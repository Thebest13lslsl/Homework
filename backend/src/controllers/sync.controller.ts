import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { logger } from '../index';
import { syncQueue } from '../jobs/queue';

const prisma = new PrismaClient();

interface AuthRequest extends Request {
  user?: { id: string; email: string };
}

export const triggerSync = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { source = 'all' } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    if (!user.googleAccessToken) {
      res.status(400).json({ error: 'Google account not connected' });
      return;
    }

    // Queue the sync job
    const job = await syncQueue.add('sync', {
      userId: req.user.id,
      source,
      timestamp: new Date(),
    });

    res.json({
      message: 'Sync started',
      jobId: job.id,
      status: 'queued',
    });
  } catch (error) {
    logger.error('Trigger sync error:', error);
    next(error);
  }
};

export const getSyncStatus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { jobId } = req.params;

    const job = await syncQueue.getJob(jobId);

    if (!job) {
      res.status(404).json({ error: 'Job not found' });
      return;
    }

    const state = await job.getState();
    const progress = job.progress();
    const data = job.data;

    res.json({
      jobId,
      state,
      progress,
      data: {
        userId: data.userId,
        source: data.source,
        timestamp: data.timestamp,
      },
    });
  } catch (error) {
    logger.error('Get sync status error:', error);
    next(error);
  }
};

export const getSyncHistory = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { limit = 10 } = req.query;

    const auditLogs = await prisma.auditLog.findMany({
      where: {
        userId: req.user.id,
        action: 'sync',
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string) || 10,
    });

    res.json({
      count: auditLogs.length,
      history: auditLogs,
    });
  } catch (error) {
    logger.error('Get sync history error:', error);
    next(error);
  }
};

export const getLastSyncTime = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const lastSync = await prisma.auditLog.findFirst({
      where: {
        userId: req.user.id,
        action: 'sync',
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      lastSyncTime: lastSync?.createdAt || null,
      message: lastSync ? `Last synced on ${lastSync.createdAt}` : 'No sync history',
    });
  } catch (error) {
    logger.error('Get last sync time error:', error);
    next(error);
  }
};

export const getSyncSummary = async (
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
    });

    const submissions = await prisma.submission.findMany({
      where: { userId: req.user.id },
    });

    const classroomAssignments = assignments.filter(a => a.source === 'CLASSROOM').length;
    const gmailAssignments = assignments.filter(a => a.source === 'GMAIL').length;
    const driveAssignments = assignments.filter(a => a.source === 'DRIVE').length;

    res.json({
      summary: {
        totalAssignments: assignments.length,
        totalSubmissions: submissions.length,
        bySource: {
          classroom: classroomAssignments,
          gmail: gmailAssignments,
          drive: driveAssignments,
          manual: assignments.filter(a => a.source === 'MANUAL').length,
        },
        pendingSync: assignments.filter(a => a.source !== 'MANUAL' && !a.completed).length,
      },
      lastSync: (await prisma.auditLog.findFirst({
        where: {
          userId: req.user.id,
          action: 'sync',
        },
        orderBy: { createdAt: 'desc' },
      }))?.createdAt || null,
    });
  } catch (error) {
    logger.error('Get sync summary error:', error);
    next(error);
  }
};

export const updateSyncSettings = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { autoSync, syncFrequency, sources } = req.body;

    const setting = await prisma.setting.upsert({
      where: { userId: req.user.id },
      update: {
        ...(autoSync !== undefined && { autoSync }),
        ...(syncFrequency && { syncFrequency }),
      },
      create: {
        userId: req.user.id,
        autoSync: autoSync !== undefined ? autoSync : true,
        syncFrequency: syncFrequency || 'daily',
      },
    });

    // Audit log the update
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'update_sync_settings',
        resource: 'setting',
        resourceId: setting.id,
      },
    });

    res.json({
      message: 'Sync settings updated',
      settings: {
        autoSync: setting.autoSync,
        syncFrequency: setting.syncFrequency,
        sources: sources || ['classroom', 'gmail', 'drive'],
      },
    });
  } catch (error) {
    logger.error('Update sync settings error:', error);
    next(error);
  }
};

export const verifySyncStatus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const status = {
      connected: !!user.googleAccessToken,
      lastSync: (await prisma.auditLog.findFirst({
        where: {
          userId: req.user.id,
          action: 'sync',
        },
        orderBy: { createdAt: 'desc' },
      }))?.createdAt || null,
      needsReauth: user.googleTokenExpiry ? new Date(user.googleTokenExpiry) < new Date() : false,
    };

    res.json(status);
  } catch (error) {
    logger.error('Verify sync status error:', error);
    next(error);
  }
};
