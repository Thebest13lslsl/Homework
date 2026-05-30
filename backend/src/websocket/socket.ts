import { Server as SocketServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { logger } from '../index';

const prisma = new PrismaClient();

interface AuthSocket extends Socket {
  userId?: string;
  email?: string;
}

export const initializeSocket = (io: SocketServer) => {
  // Middleware for authentication
  io.use((socket: AuthSocket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('Authentication token missing'));
    }

    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'your-secret-key'
      ) as { userId: string; email: string };

      socket.userId = decoded.userId;
      socket.email = decoded.email;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: AuthSocket) => {
    logger.info(`User ${socket.userId} connected via WebSocket`);

    // Join user-specific room
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    // Assignment updates
    socket.on('assignment:updated', async (data) => {
      try {
        const assignment = await prisma.assignment.findFirst({
          where: { id: data.id, userId: socket.userId },
        });

        if (assignment) {
          io.to(`user:${socket.userId}`).emit('assignment:change', {
            type: 'update',
            assignment,
          });
        }
      } catch (error) {
        logger.error('Assignment update error:', error);
      }
    });

    // Submission events
    socket.on('submission:created', async (data) => {
      try {
        const submission = await prisma.submission.findFirst({
          where: { id: data.id, userId: socket.userId },
        });

        if (submission) {
          io.to(`user:${socket.userId}`).emit('submission:change', {
            type: 'create',
            submission,
          });
        }
      } catch (error) {
        logger.error('Submission create error:', error);
      }
    });

    socket.on('submission:submitted', async (data) => {
      try {
        const submission = await prisma.submission.findFirst({
          where: { id: data.id, userId: socket.userId },
        });

        if (submission) {
          io.to(`user:${socket.userId}`).emit('submission:change', {
            type: 'submit',
            submission,
          });
        }
      } catch (error) {
        logger.error('Submission submit error:', error);
      }
    });

    // Sync events
    socket.on('sync:start', () => {
      io.to(`user:${socket.userId}`).emit('sync:status', {
        status: 'starting',
        timestamp: new Date(),
      });
    });

    socket.on('sync:progress', (data) => {
      io.to(`user:${socket.userId}`).emit('sync:status', {
        status: 'in_progress',
        progress: data.progress,
        timestamp: new Date(),
      });
    });

    socket.on('sync:complete', (data) => {
      io.to(`user:${socket.userId}`).emit('sync:status', {
        status: 'complete',
        syncedCount: data.syncedCount,
        timestamp: new Date(),
      });
    });

    // Study group notifications
    socket.on('group:message', async (data) => {
      try {
        const group = await prisma.studyGroup.findFirst({
          where: {
            id: data.groupId,
            members: {
              some: { userId: socket.userId },
            },
          },
        });

        if (group) {
          io.to(`group:${data.groupId}`).emit('group:message', {
            userId: socket.userId,
            message: data.message,
            timestamp: new Date(),
          });
        }
      } catch (error) {
        logger.error('Group message error:', error);
      }
    });

    socket.on('group:join', async (data) => {
      const groupRoom = `group:${data.groupId}`;
      socket.join(groupRoom);
      io.to(groupRoom).emit('group:user-joined', {
        userId: socket.userId,
        timestamp: new Date(),
      });
    });

    socket.on('group:leave', async (data) => {
      const groupRoom = `group:${data.groupId}`;
      socket.leave(groupRoom);
      io.to(groupRoom).emit('group:user-left', {
        userId: socket.userId,
        timestamp: new Date(),
      });
    });

    // Grade notifications
    socket.on('grade:received', async (data) => {
      try {
        const grade = await prisma.grade.findFirst({
          where: {
            id: data.id,
            userId: socket.userId,
          },
        });

        if (grade) {
          io.to(`user:${socket.userId}`).emit('grade:notification', {
            type: 'new_grade',
            grade,
            timestamp: new Date(),
          });
        }
      } catch (error) {
        logger.error('Grade notification error:', error);
      }
    });

    // Schedule reminders
    socket.on('schedule:reminder', async (data) => {
      try {
        const schedule = await prisma.schedule.findFirst({
          where: {
            id: data.id,
            userId: socket.userId,
          },
        });

        if (schedule) {
          io.to(`user:${socket.userId}`).emit('schedule:reminder', {
            schedule,
            message: `Reminder: ${schedule.title}`,
            timestamp: new Date(),
          });
        }
      } catch (error) {
        logger.error('Schedule reminder error:', error);
      }
    });

    // Real-time AI generation progress
    socket.on('ai:generate:start', (data) => {
      socket.emit('ai:progress', {
        assignmentId: data.assignmentId,
        status: 'started',
        progress: 0,
      });
    });

    socket.on('ai:generate:progress', (data) => {
      socket.emit('ai:progress', {
        assignmentId: data.assignmentId,
        status: 'in_progress',
        progress: data.progress,
      });
    });

    socket.on('ai:generate:complete', (data) => {
      socket.emit('ai:progress', {
        assignmentId: data.assignmentId,
        status: 'complete',
        progress: 100,
        submissionId: data.submissionId,
      });
    });

    // Typing indicators
    socket.on('typing', (data) => {
      io.to(`group:${data.groupId}`).emit('user:typing', {
        userId: socket.userId,
        email: socket.email,
      });
    });

    socket.on('stop-typing', (data) => {
      io.to(`group:${data.groupId}`).emit('user:stop-typing', {
        userId: socket.userId,
      });
    });

    // Disconnect
    socket.on('disconnect', () => {
      logger.info(`User ${socket.userId} disconnected`);
    });

    // Error handling
    socket.on('error', (error) => {
      logger.error(`WebSocket error for user ${socket.userId}:`, error);
    });
  });

  return io;
};

// Helper function to emit events from backend
export const emitToUser = (io: SocketServer, userId: string, event: string, data: any) => {
  io.to(`user:${userId}`).emit(event, data);
};

export const emitToGroup = (io: SocketServer, groupId: string, event: string, data: any) => {
  io.to(`group:${groupId}`).emit(event, data);
};
