import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { logger } from '../index';

const prisma = new PrismaClient();

interface AuthRequest extends Request {
  user?: { id: string; email: string };
}

export const getGradeTrends = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { months = 6 } = req.query;
    const monthsNum = parseInt(months as string) || 6;

    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - monthsNum);

    const grades = await prisma.grade.findMany({
      where: {
        userId: req.user.id,
        createdAt: { gte: startDate },
      },
      select: {
        percentage: true,
        createdAt: true,
        assignment: {
          select: {
            courseName: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    const trendsByMonth = grades.reduce((acc: any, grade) => {
      const month = grade.createdAt.toISOString().split('T')[0].substring(0, 7);
      if (!acc[month]) {
        acc[month] = { count: 0, total: 0, avg: 0 };
      }
      acc[month].count += 1;
      acc[month].total += grade.percentage;
      acc[month].avg = Math.round((acc[month].total / acc[month].count) * 100) / 100;
      return acc;
    }, {});

    const trendsByCourse = grades.reduce((acc: any, grade) => {
      const course = grade.assignment?.courseName || 'Unknown';
      if (!acc[course]) {
        acc[course] = { count: 0, total: 0, avg: 0 };
      }
      acc[course].count += 1;
      acc[course].total += grade.percentage;
      acc[course].avg = Math.round((acc[course].total / acc[course].count) * 100) / 100;
      return acc;
    }, {});

    res.json({
      byMonth: trendsByMonth,
      byCourse: trendsByCourse,
      totalGrades: grades.length,
    });
  } catch (error) {
    logger.error('Get grade trends error:', error);
    next(error);
  }
};

export const getPredictions = async (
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
      include: {
        grades: true,
        submissions: true,
      },
    });

    const completedAssignments = assignments.filter(a => a.completed);
    const pendingAssignments = assignments.filter(a => !a.completed);

    if (completedAssignments.length === 0) {
      res.json({
        prediction: null,
        confidence: 0,
        message: 'Not enough data for prediction',
      });
      return;
    }

    const avgScore = completedAssignments.reduce((sum, a) => {
      const grades = a.grades;
      if (grades.length === 0) return sum;
      return sum + grades.reduce((s, g) => s + g.percentage, 0) / grades.length;
    }, 0) / completedAssignments.length;

    const difficulty = assignments.reduce((sum, a) => sum + (a.priority || 5), 0) / assignments.length;
    const completionRate = completedAssignments.length / assignments.length;

    // Simple prediction: lower completion rate and higher difficulty = lower predicted score
    const predictedScore = Math.max(0, Math.min(100,
      avgScore * completionRate - (difficulty - 5) * 2
    ));

    // Confidence based on data size
    const confidence = Math.min(100, (completedAssignments.length / 10) * 100);

    res.json({
      predictedScore: Math.round(predictedScore * 100) / 100,
      confidence: Math.round(confidence),
      completionRate: Math.round(completionRate * 100),
      avgHistoricalScore: Math.round(avgScore * 100) / 100,
      pendingAssignments: pendingAssignments.length,
    });
  } catch (error) {
    logger.error('Get predictions error:', error);
    next(error);
  }
};

export const getWeaknesses = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const grades = await prisma.grade.findMany({
      where: { userId: req.user.id },
      include: {
        assignment: {
          select: {
            type: true,
            subject: true,
          },
        },
      },
    });

    // Identify weaknesses by assignment type
    const weaknessesByType = grades.reduce((acc: any, grade) => {
      const type = grade.assignment?.type || 'OTHER';
      if (!acc[type]) {
        acc[type] = { count: 0, total: 0, avg: 0 };
      }
      acc[type].count += 1;
      acc[type].total += grade.percentage;
      acc[type].avg = Math.round((acc[type].total / acc[type].count) * 100) / 100;
      return acc;
    }, {});

    // Identify weaknesses by subject
    const weaknessesBySubject = grades.reduce((acc: any, grade) => {
      const subject = grade.assignment?.subject || 'Unknown';
      if (!acc[subject]) {
        acc[subject] = { count: 0, total: 0, avg: 0 };
      }
      acc[subject].count += 1;
      acc[subject].total += grade.percentage;
      acc[subject].avg = Math.round((acc[subject].total / acc[subject].count) * 100) / 100;
      return acc;
    }, {});

    // Find low-performing areas
    const threshold = 70;
    const weakAreas = Object.entries(weaknessesByType)
      .filter(([_, data]: any) => data.avg < threshold)
      .map(([type, data]: any) => ({
        type,
        ...data,
      }));

    res.json({
      weaknessesByType,
      weaknessesBySubject,
      lowPerformingAreas: weakAreas,
      overallThreshold: threshold,
    });
  } catch (error) {
    logger.error('Get weaknesses error:', error);
    next(error);
  }
};

export const getPerformanceSummary = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const grades = await prisma.grade.findMany({
      where: { userId: req.user.id },
    });

    const assignments = await prisma.assignment.findMany({
      where: { userId: req.user.id },
    });

    const submissions = await prisma.submission.findMany({
      where: { userId: req.user.id },
    });

    const avgScore = grades.length > 0
      ? Math.round((grades.reduce((sum, g) => sum + g.percentage, 0) / grades.length) * 100) / 100
      : 0;

    const highestScore = grades.length > 0
      ? Math.max(...grades.map(g => g.percentage))
      : 0;

    const lowestScore = grades.length > 0
      ? Math.min(...grades.map(g => g.percentage))
      : 0;

    const completedAssignments = assignments.filter(a => a.completed).length;
    const completionRate = assignments.length > 0
      ? Math.round((completedAssignments / assignments.length) * 100)
      : 0;

    const aiGeneratedCount = submissions.filter(s => s.aiGenerated).length;

    res.json({
      averageScore: avgScore,
      highestScore,
      lowestScore,
      totalGrades: grades.length,
      totalAssignments: assignments.length,
      completedAssignments,
      completionRate,
      totalSubmissions: submissions.length,
      aiGeneratedSubmissions: aiGeneratedCount,
    });
  } catch (error) {
    logger.error('Get performance summary error:', error);
    next(error);
  }
};

export const getAssignmentAnalytics = async (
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
      include: {
        submissions: true,
        grades: true,
      },
    });

    const analytics = {
      total: assignments.length,
      completed: assignments.filter(a => a.completed).length,
      pending: assignments.filter(a => !a.completed).length,
      overdue: assignments.filter(a => new Date(a.dueDate) < new Date() && !a.completed).length,
      aiGenerated: assignments.filter(a => a.aiGeneratedContent).length,
      averageTimeToCompletion: 0,
      statusBreakdown: {
        pending: assignments.filter(a => a.status === 'pending').length,
        in_progress: assignments.filter(a => a.status === 'in_progress').length,
        submitted: assignments.filter(a => a.status === 'submitted').length,
        graded: assignments.filter(a => a.status === 'graded').length,
      },
    };

    res.json(analytics);
  } catch (error) {
    logger.error('Get assignment analytics error:', error);
    next(error);
  }
};

export const getUpcomingDeadlines = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { days = 30 } = req.query;
    const daysNum = parseInt(days as string) || 30;

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + daysNum);

    const assignments = await prisma.assignment.findMany({
      where: {
        userId: req.user.id,
        completed: false,
        dueDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { dueDate: 'asc' },
      include: {
        submissions: {
          select: { id: true, status: true },
        },
      },
    });

    res.json({
      count: assignments.length,
      assignments: assignments.map(a => ({
        id: a.id,
        title: a.title,
        dueDate: a.dueDate,
        subject: a.subject,
        priority: a.priority,
        submitted: a.submissions.length > 0,
        daysUntilDue: Math.ceil((new Date(a.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)),
      })),
    });
  } catch (error) {
    logger.error('Get upcoming deadlines error:', error);
    next(error);
  }
};
