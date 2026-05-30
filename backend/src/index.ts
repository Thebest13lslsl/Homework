import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import dotenv from 'dotenv';
import winston from 'winston';

import { securityMiddleware } from './middleware/security';
import { errorHandler } from './middleware/errorHandler';
import { rateLimiter, aiRateLimiter } from './middleware/rateLimiter';
import { authMiddleware } from './middleware/auth';
import authRoutes from './routes/auth.routes';
import assignmentRoutes from './routes/assignments.routes';
import aiRoutes from './routes/ai.routes';
import submissionRoutes from './routes/submissions.routes';
import analyticsRoutes from './routes/analytics.routes';
import scheduleRoutes from './routes/schedule.routes';
import studyRoutes from './routes/study.routes';
import collaborationRoutes from './routes/collaboration.routes';
import syncRoutes from './routes/sync.routes';
import settingsRoutes from './routes/settings.routes';
import { initializeQueue } from './jobs/queue';
import { initializeSocket } from './websocket/socket';

dotenv.config();

const app: Express = express();
const httpServer = createServer(app);
const io = new SocketServer(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
});

// Logger setup
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'homeworkai-backend' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}

// Global middleware
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Security middleware
app.use(securityMiddleware);

// Rate limiting
app.use('/api/ai/', aiRateLimiter);
app.use('/api/', rateLimiter);

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/assignments', authMiddleware, assignmentRoutes);
app.use('/api/ai', authMiddleware, aiRoutes);
app.use('/api/submissions', authMiddleware, submissionRoutes);
app.use('/api/analytics', authMiddleware, analyticsRoutes);
app.use('/api/schedule', authMiddleware, scheduleRoutes);
app.use('/api/study', authMiddleware, studyRoutes);
app.use('/api/collaboration', authMiddleware, collaborationRoutes);
app.use('/api/sync', authMiddleware, syncRoutes);
app.use('/api/settings', authMiddleware, settingsRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`,
    timestamp: new Date().toISOString(),
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Initialize Socket.io
initializeSocket(io);

// Initialize job queue
initializeQueue().catch(err => {
  logger.error('Failed to initialize job queue:', err);
  process.exit(1);
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    httpServer.listen(PORT, () => {
      logger.info(`HomeworkAI Backend running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  httpServer.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  httpServer.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

startServer();

export { app, httpServer, io, logger };
