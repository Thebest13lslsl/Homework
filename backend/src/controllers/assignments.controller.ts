import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../index';

const prisma = new PrismaClient();

interface AuthRequest extends Request {
  user?: { id: string; email: string };
}

export const getAssignments = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { status, source, sortBy = 'dueDate', order = 'asc', limit = 20, offset = 0 } = req.query;

    const where: any = { userId: req.user.id };

    if (status) {
      where.status = status;
    }

    if (source) {
      where.source = source;
    }

    const orderBy: any = {};
    if (sortBy === 'dueDate') {
      orderBy.dueDate = order === 'desc' ? 'desc' : 'asc';
    } else if (sortBy === 'priority') {
      orderBy.priority = order === 'desc' ? 'desc' : 'asc';
    } else if (sortBy === 'createdAt') {
      orderBy.createdAt = order === 'desc' ? 'desc' : 'asc';
    }

    const assignments = await prisma.assignment.findMany({
      where,
      orderBy,
      skip: parseInt(offset as string) || 0,
      take: parseInt(limit as string) || 20,
      include: {
        submissions: {
          select: { id: true, status: true, submittedAt: true },
        },
        grades: {
          select: { id: true, score: true, percentage: true },
        },
      },
    });

    const total = await prisma.assignment.count({ where });

    res.json({
      data: assignments,
      pagination: {
        total,
        limit: parseInt(limit as string) || 20,
        offset: parseInt(offset as string) || 0,
      },
    });
  } catch (error) {
    logger.error('Get assignments error:', error);
    next(error);
  }
};

export const getAssignment = async (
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

    const assignment = await prisma.assignment.findFirst({
      where: { id, userId: req.user.id },
      include: {
        submissions: true,
        grades: true,
        feedbacks: true,
        studyMaterials: true,
      },
    });

    if (!assignment) {
      res.status(404).json({ error: 'Assignment not found' });
      return;
    }

    res.json(assignment);
  } catch (error) {
    logger.error('Get assignment error:', error);
    next(error);
  }
};

export const createAssignment = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { title, description, dueDate, source = 'MANUAL', subject, class: className, priority = 5 } = req.body;

    if (!title || !dueDate) {
      res.status(400).json({ error: 'Title and dueDate are required' });
      return;
    }

    const assignment = await prisma.assignment.create({
      data: {
        id: uuidv4(),
        userId: req.user.id,
        title,
        description,
        dueDate: new Date(dueDate),
        source,
        subject,
        class: className,
        priority,
      },
    });

    res.status(201).json(assignment);
  } catch (error) {
    logger.error('Create assignment error:', error);
    next(error);
  }
};

export const updateAssignment = async (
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
    const { title, description, dueDate, status, priority, completed } = req.body;

    const assignment = await prisma.assignment.findFirst({
      where: { id, userId: req.user.id },
    });

    if (!assignment) {
      res.status(404).json({ error: 'Assignment not found' });
      return;
    }

    const updated = await prisma.assignment.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(dueDate && { dueDate: new Date(dueDate) }),
        ...(status && { status }),
        ...(priority && { priority }),
        ...(completed !== undefined && { completed }),
      },
    });

    res.json(updated);
  } catch (error) {
    logger.error('Update assignment error:', error);
    next(error);
  }
};

export const deleteAssignment = async (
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

    const assignment = await prisma.assignment.findFirst({
      where: { id, userId: req.user.id },
    });

    if (!assignment) {
      res.status(404).json({ error: 'Assignment not found' });
      return;
    }

    await prisma.assignment.delete({
      where: { id },
    });

    res.json({ message: 'Assignment deleted successfully' });
  } catch (error) {
    logger.error('Delete assignment error:', error);
    next(error);
  }
};

export const getAssignmentStats = async (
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
      where: { userId: req.user.id },
      include: { grades: true },
    });

    const total = assignments.length;
    const completed = assignments.filter(a => a.completed).length;
    const pending = assignments.filter(a => !a.completed).length;
    const aiGenerated = assignments.filter(a => a.aiGeneratedContent).length;

    const avgScore = assignments.reduce((sum, a) => {
      const grades = a.grades;
      if (grades.length === 0) return sum;
      const avg = grades.reduce((s, g) => s + g.percentage, 0) / grades.length;
      return sum + avg;
    }, 0) / (assignments.filter(a => a.grades.length > 0).length || 1);

    const bySource = assignments.reduce((acc: any, a) => {
      acc[a.source] = (acc[a.source] || 0) + 1;
      return acc;
    }, {});

    res.json({
      total,
      completed,
      pending,
      aiGenerated,
      averageScore: Math.round(avgScore * 100) / 100,
      bySource,
    });
  } catch (error) {
    logger.error('Get assignment stats error:', error);
    next(error);
  }
};

export const bulkUpdateAssignments = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { ids, updates } = req.body;

    if (!Array.isArray(ids) || !updates) {
      res.status(400).json({ error: 'ids array and updates object are required' });
      return;
    }

    const assignments = await prisma.assignment.findMany({
      where: { id: { in: ids }, userId: req.user.id },
    });

    if (assignments.length !== ids.length) {
      res.status(403).json({ error: 'Some assignments do not belong to you' });
      return;
    }

    const updated = await Promise.all(
      ids.map(id =>
        prisma.assignment.update({
          where: { id },
          data: updates,
        })
      )
    );

    res.json(updated);
  } catch (error) {
    logger.error('Bulk update assignments error:', error);
    next(error);
  }
};
