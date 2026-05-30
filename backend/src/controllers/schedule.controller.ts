import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../index';

const prisma = new PrismaClient();

interface AuthRequest extends Request {
  user?: { id: string; email: string };
}

export const getSchedule = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { startDate, endDate } = req.query;

    const where: any = { userId: req.user.id };

    if (startDate && endDate) {
      where.startTime = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string),
      };
    }

    const schedules = await prisma.schedule.findMany({
      where,
      orderBy: { startTime: 'asc' },
      include: {
        assignment: {
          select: { title: true, dueDate: true, priority: true },
        },
      },
    });

    res.json({
      count: schedules.length,
      schedules,
    });
  } catch (error) {
    logger.error('Get schedule error:', error);
    next(error);
  }
};

export const createSchedule = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { assignmentId, title, description, startTime, endTime, recurring } = req.body;

    if (!title || !startTime || !endTime) {
      res.status(400).json({ error: 'title, startTime, and endTime are required' });
      return;
    }

    if (assignmentId) {
      const assignment = await prisma.assignment.findFirst({
        where: { id: assignmentId, userId: req.user.id },
      });

      if (!assignment) {
        res.status(404).json({ error: 'Assignment not found' });
        return;
      }
    }

    const schedule = await prisma.schedule.create({
      data: {
        id: uuidv4(),
        userId: req.user.id,
        assignmentId: assignmentId || null,
        title,
        description,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        recurring: recurring || null,
      },
    });

    res.status(201).json(schedule);
  } catch (error) {
    logger.error('Create schedule error:', error);
    next(error);
  }
};

export const updateSchedule = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;
    const { title, description, startTime, endTime, recurring } = req.body;

    const schedule = await prisma.schedule.findFirst({
      where: { id, userId: req.user.id },
    });

    if (!schedule) {
      res.status(404).json({ error: 'Schedule not found' });
      return;
    }

    const updated = await prisma.schedule.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(startTime && { startTime: new Date(startTime) }),
        ...(endTime && { endTime: new Date(endTime) }),
        ...(recurring !== undefined && { recurring }),
      },
    });

    res.json(updated);
  } catch (error) {
    logger.error('Update schedule error:', error);
    next(error);
  }
};

export const deleteSchedule = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const schedule = await prisma.schedule.findFirst({
      where: { id, userId: req.user.id },
    });

    if (!schedule) {
      res.status(404).json({ error: 'Schedule not found' });
      return;
    }

    await prisma.schedule.delete({
      where: { id },
    });

    res.json({ message: 'Schedule deleted successfully' });
  } catch (error) {
    logger.error('Delete schedule error:', error);
    next(error);
  }
};

export const smartSchedule = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { assignmentId } = req.body;

    if (!assignmentId) {
      res.status(400).json({ error: 'assignmentId is required' });
      return;
    }

    const assignment = await prisma.assignment.findFirst({
      where: { id: assignmentId, userId: req.user.id },
    });

    if (!assignment) {
      res.status(404).json({ error: 'Assignment not found' });
      return;
    }

    // Get user's existing schedules to find availability
    const existingSchedules = await prisma.schedule.findMany({
      where: {
        userId: req.user.id,
        startTime: { gte: new Date() },
      },
    });

    // Calculate suggested study time based on priority and due date
    const daysUntilDue = Math.ceil((new Date(assignment.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    const estimatedHours = (assignment.priority || 5) / 5 * 4; // 1-4 hours depending on priority

    // Find the best available time slot
    const startTime = new Date();
    startTime.setHours(startTime.getHours() + 2); // Start 2 hours from now

    const endTime = new Date(startTime);
    endTime.setHours(endTime.getHours() + Math.min(2, estimatedHours)); // 2-hour blocks

    const schedule = await prisma.schedule.create({
      data: {
        id: uuidv4(),
        userId: req.user.id,
        assignmentId,
        title: `Work on: ${assignment.title}`,
        startTime,
        endTime,
        recurring: daysUntilDue > 7 ? 'weekly' : null,
      },
    });

    res.status(201).json({
      schedule,
      suggestion: {
        estimatedHours,
        daysUntilDue,
        suggestedSchedule: `${estimatedHours.toFixed(1)} hours per session`,
      },
    });
  } catch (error) {
    logger.error('Smart schedule error:', error);
    next(error);
  }
};

export const getCalendarData = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { month, year } = req.query;

    const startDate = new Date(
      parseInt(year as string) || new Date().getFullYear(),
      parseInt(month as string) || new Date().getMonth(),
      1
    );

    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);

    const schedules = await prisma.schedule.findMany({
      where: {
        userId: req.user.id,
        startTime: { gte: startDate, lte: endDate },
      },
      include: {
        assignment: {
          select: { title: true, priority: true },
        },
      },
    });

    const assignments = await prisma.assignment.findMany({
      where: {
        userId: req.user.id,
        dueDate: { gte: startDate, lte: endDate },
      },
      select: { id: true, title: true, dueDate: true, priority: true, completed: true },
    });

    const events = [
      ...schedules.map(s => ({
        id: s.id,
        type: 'schedule',
        title: s.title,
        startDate: s.startTime,
        endDate: s.endTime,
        assignment: s.assignment?.title,
      })),
      ...assignments.map(a => ({
        id: a.id,
        type: 'deadline',
        title: `Due: ${a.title}`,
        startDate: a.dueDate,
        priority: a.priority,
        completed: a.completed,
      })),
    ];

    res.json({
      month: month ? parseInt(month as string) : new Date().getMonth(),
      year: year ? parseInt(year as string) : new Date().getFullYear(),
      events,
    });
  } catch (error) {
    logger.error('Get calendar data error:', error);
    next(error);
  }
};

export const suggestSchedule = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const assignments = await prisma.assignment.findMany({
      where: {
        userId: req.user.id,
        completed: false,
      },
    });

    const suggestions = assignments
      .filter(a => new Date(a.dueDate) > new Date())
      .sort((a, b) => {
        // Sort by urgency: closer due date + higher priority
        const urgencyA = (new Date(a.dueDate).getTime() - new Date().getTime()) + ((10 - a.priority) * 1000000);
        const urgencyB = (new Date(b.dueDate).getTime() - new Date().getTime()) + ((10 - b.priority) * 1000000);
        return urgencyA - urgencyB;
      })
      .slice(0, 5)
      .map(a => ({
        assignmentId: a.id,
        title: a.title,
        daysUntilDue: Math.ceil((new Date(a.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)),
        priority: a.priority,
        suggestedHours: Math.ceil((a.priority || 5) / 5 * 4),
      }));

    res.json({
      suggestions,
      message: `You have ${suggestions.length} assignments to prioritize. We suggest working on them in this order.`,
    });
  } catch (error) {
    logger.error('Suggest schedule error:', error);
    next(error);
  }
};
