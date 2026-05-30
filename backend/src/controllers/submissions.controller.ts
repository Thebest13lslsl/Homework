import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../index';

const prisma = new PrismaClient();

interface AuthRequest extends Request {
  user?: { id: string; email: string };
}

export const getSubmissions = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { assignmentId, status, limit = 20, offset = 0 } = req.query;

    const where: any = { userId: req.user.id };

    if (assignmentId) {
      where.assignmentId = assignmentId;
    }

    if (status) {
      where.status = status;
    }

    const submissions = await prisma.submission.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: parseInt(offset as string) || 0,
      take: parseInt(limit as string) || 20,
      include: {
        assignment: {
          select: { title: true, dueDate: true },
        },
        grade: true,
      },
    });

    const total = await prisma.submission.count({ where });

    res.json({
      data: submissions,
      pagination: {
        total,
        limit: parseInt(limit as string) || 20,
        offset: parseInt(offset as string) || 0,
      },
    });
  } catch (error) {
    logger.error('Get submissions error:', error);
    next(error);
  }
};

export const getSubmission = async (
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

    const submission = await prisma.submission.findFirst({
      where: { id, userId: req.user.id },
      include: {
        assignment: true,
        grade: true,
      },
    });

    if (!submission) {
      res.status(404).json({ error: 'Submission not found' });
      return;
    }

    res.json(submission);
  } catch (error) {
    logger.error('Get submission error:', error);
    next(error);
  }
};

export const createSubmission = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { assignmentId, content, fileUrl, target = 'MANUAL' } = req.body;

    if (!assignmentId) {
      res.status(400).json({ error: 'assignmentId is required' });
      return;
    }

    if (!content && !fileUrl) {
      res.status(400).json({ error: 'Either content or fileUrl is required' });
      return;
    }

    const assignment = await prisma.assignment.findFirst({
      where: { id: assignmentId, userId: req.user.id },
    });

    if (!assignment) {
      res.status(404).json({ error: 'Assignment not found' });
      return;
    }

    const submission = await prisma.submission.create({
      data: {
        id: uuidv4(),
        userId: req.user.id,
        assignmentId,
        content: content || '',
        fileUrl,
        target,
        status: 'draft',
      },
    });

    res.status(201).json(submission);
  } catch (error) {
    logger.error('Create submission error:', error);
    next(error);
  }
};

export const updateSubmission = async (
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
    const { content, fileUrl, status } = req.body;

    const submission = await prisma.submission.findFirst({
      where: { id, userId: req.user.id },
    });

    if (!submission) {
      res.status(404).json({ error: 'Submission not found' });
      return;
    }

    const updated = await prisma.submission.update({
      where: { id },
      data: {
        ...(content !== undefined && { content }),
        ...(fileUrl && { fileUrl }),
        ...(status && { status }),
      },
    });

    res.json(updated);
  } catch (error) {
    logger.error('Update submission error:', error);
    next(error);
  }
};

export const submitToTarget = async (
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

    const submission = await prisma.submission.findFirst({
      where: { id, userId: req.user.id },
    });

    if (!submission) {
      res.status(404).json({ error: 'Submission not found' });
      return;
    }

    if (submission.status === 'submitted' || submission.status === 'confirmed') {
      res.status(400).json({ error: 'Submission has already been submitted' });
      return;
    }

    // In a real implementation, this would call the appropriate API
    // (Google Classroom, Google Drive, etc.) based on submission.target
    // For now, we simulate the submission process

    const updated = await prisma.submission.update({
      where: { id },
      data: {
        status: 'submitted',
        submittedAt: new Date(),
      },
    });

    // Update assignment status
    await prisma.assignment.update({
      where: { id: submission.assignmentId },
      data: {
        status: 'submitted',
      },
    });

    res.json({
      ...updated,
      message: 'Submission submitted successfully',
    });
  } catch (error) {
    logger.error('Submit to target error:', error);
    next(error);
  }
};

export const deleteSubmission = async (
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

    const submission = await prisma.submission.findFirst({
      where: { id, userId: req.user.id },
    });

    if (!submission) {
      res.status(404).json({ error: 'Submission not found' });
      return;
    }

    if (submission.status === 'submitted' || submission.status === 'confirmed') {
      res.status(400).json({ error: 'Cannot delete submitted submission' });
      return;
    }

    await prisma.submission.delete({
      where: { id },
    });

    res.json({ message: 'Submission deleted successfully' });
  } catch (error) {
    logger.error('Delete submission error:', error);
    next(error);
  }
};

export const getSubmissionStatus = async (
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

    const submission = await prisma.submission.findFirst({
      where: { id, userId: req.user.id },
      include: {
        assignment: {
          select: { title: true, dueDate: true },
        },
        grade: {
          select: { id: true, score: true, percentage: true, letterGrade: true },
        },
      },
    });

    if (!submission) {
      res.status(404).json({ error: 'Submission not found' });
      return;
    }

    res.json({
      id: submission.id,
      assignmentId: submission.assignmentId,
      status: submission.status,
      submittedAt: submission.submittedAt,
      aiGenerated: submission.aiGenerated,
      qualityScore: submission.qualityScore,
      grade: submission.grade,
      assignment: submission.assignment,
    });
  } catch (error) {
    logger.error('Get submission status error:', error);
    next(error);
  }
};

export const updateSubmissionVersion = async (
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

    const submission = await prisma.submission.findFirst({
      where: { id, userId: req.user.id },
    });

    if (!submission) {
      res.status(404).json({ error: 'Submission not found' });
      return;
    }

    const updated = await prisma.submission.update({
      where: { id },
      data: {
        version: { increment: 1 },
      },
    });

    res.json(updated);
  } catch (error) {
    logger.error('Update submission version error:', error);
    next(error);
  }
};
