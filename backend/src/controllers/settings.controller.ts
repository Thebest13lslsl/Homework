import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { logger } from '../index';

const prisma = new PrismaClient();

interface AuthRequest extends Request {
  user?: { id: string; email: string };
}

export const getSettings = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    let settings = await prisma.setting.findUnique({
      where: { userId: req.user.id },
    });

    if (!settings) {
      settings = await prisma.setting.create({
        data: {
          userId: req.user.id,
        },
      });
    }

    res.json(settings);
  } catch (error) {
    logger.error('Get settings error:', error);
    next(error);
  }
};

export const updateSettings = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const {
      theme,
      language,
      timezone,
      notificationsEnabled,
      emailNotifications,
      pushNotifications,
      aiHelpEnabled,
      autoSync,
      syncFrequency,
      privacyLevel,
      shareAnalytics,
    } = req.body;

    let settings = await prisma.setting.findUnique({
      where: { userId: req.user.id },
    });

    if (!settings) {
      settings = await prisma.setting.create({
        data: {
          userId: req.user.id,
        },
      });
    }

    const updated = await prisma.setting.update({
      where: { userId: req.user.id },
      data: {
        ...(theme && { theme }),
        ...(language && { language }),
        ...(timezone && { timezone }),
        ...(notificationsEnabled !== undefined && { notificationsEnabled }),
        ...(emailNotifications !== undefined && { emailNotifications }),
        ...(pushNotifications !== undefined && { pushNotifications }),
        ...(aiHelpEnabled !== undefined && { aiHelpEnabled }),
        ...(autoSync !== undefined && { autoSync }),
        ...(syncFrequency && { syncFrequency }),
        ...(privacyLevel && { privacyLevel }),
        ...(shareAnalytics !== undefined && { shareAnalytics }),
      },
    });

    // Audit log the update
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'update_settings',
        resource: 'setting',
        resourceId: updated.id,
      },
    });

    res.json(updated);
  } catch (error) {
    logger.error('Update settings error:', error);
    next(error);
  }
};

export const updateTheme = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { theme } = req.body;

    if (!['light', 'dark', 'system'].includes(theme)) {
      res.status(400).json({ error: 'Invalid theme value' });
      return;
    }

    const updated = await prisma.setting.upsert({
      where: { userId: req.user.id },
      update: { theme },
      create: {
        userId: req.user.id,
        theme,
      },
    });

    res.json({ theme: updated.theme });
  } catch (error) {
    logger.error('Update theme error:', error);
    next(error);
  }
};

export const updateNotifications = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { notificationsEnabled, emailNotifications, pushNotifications } = req.body;

    const updated = await prisma.setting.upsert({
      where: { userId: req.user.id },
      update: {
        ...(notificationsEnabled !== undefined && { notificationsEnabled }),
        ...(emailNotifications !== undefined && { emailNotifications }),
        ...(pushNotifications !== undefined && { pushNotifications }),
      },
      create: {
        userId: req.user.id,
        notificationsEnabled: notificationsEnabled !== undefined ? notificationsEnabled : true,
        emailNotifications: emailNotifications !== undefined ? emailNotifications : true,
        pushNotifications: pushNotifications !== undefined ? pushNotifications : false,
      },
    });

    res.json({
      notificationsEnabled: updated.notificationsEnabled,
      emailNotifications: updated.emailNotifications,
      pushNotifications: updated.pushNotifications,
    });
  } catch (error) {
    logger.error('Update notifications error:', error);
    next(error);
  }
};

export const updatePrivacy = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { privacyLevel, shareAnalytics } = req.body;

    if (privacyLevel && !['private', 'friends', 'public'].includes(privacyLevel)) {
      res.status(400).json({ error: 'Invalid privacy level' });
      return;
    }

    const updated = await prisma.setting.upsert({
      where: { userId: req.user.id },
      update: {
        ...(privacyLevel && { privacyLevel }),
        ...(shareAnalytics !== undefined && { shareAnalytics }),
      },
      create: {
        userId: req.user.id,
        privacyLevel: privacyLevel || 'private',
        shareAnalytics: shareAnalytics !== undefined ? shareAnalytics : false,
      },
    });

    res.json({
      privacyLevel: updated.privacyLevel,
      shareAnalytics: updated.shareAnalytics,
    });
  } catch (error) {
    logger.error('Update privacy error:', error);
    next(error);
  }
};

export const updateAISettings = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { aiHelpEnabled } = req.body;

    const updated = await prisma.setting.upsert({
      where: { userId: req.user.id },
      update: { aiHelpEnabled },
      create: {
        userId: req.user.id,
        aiHelpEnabled: aiHelpEnabled !== undefined ? aiHelpEnabled : true,
      },
    });

    res.json({ aiHelpEnabled: updated.aiHelpEnabled });
  } catch (error) {
    logger.error('Update AI settings error:', error);
    next(error);
  }
};

export const resetSettings = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    await prisma.setting.deleteMany({
      where: { userId: req.user.id },
    });

    const defaults = await prisma.setting.create({
      data: {
        userId: req.user.id,
      },
    });

    // Audit log the reset
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'reset_settings',
        resource: 'setting',
        resourceId: defaults.id,
      },
    });

    res.json({
      message: 'Settings reset to defaults',
      settings: defaults,
    });
  } catch (error) {
    logger.error('Reset settings error:', error);
    next(error);
  }
};

export const getAISettings = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const settings = await prisma.setting.findUnique({
      where: { userId: req.user.id },
      select: {
        aiHelpEnabled: true,
      },
    });

    res.json({
      aiHelpEnabled: settings?.aiHelpEnabled ?? true,
      models: ['claude-3-5-sonnet-20241022'],
    });
  } catch (error) {
    logger.error('Get AI settings error:', error);
    next(error);
  }
};

export const getSyncSettings = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const settings = await prisma.setting.findUnique({
      where: { userId: req.user.id },
      select: {
        autoSync: true,
        syncFrequency: true,
      },
    });

    res.json({
      autoSync: settings?.autoSync ?? true,
      syncFrequency: settings?.syncFrequency ?? 'daily',
    });
  } catch (error) {
    logger.error('Get sync settings error:', error);
    next(error);
  }
};

export const exportSettings = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const settings = await prisma.setting.findUnique({
      where: { userId: req.user.id },
    });

    if (!settings) {
      res.status(404).json({ error: 'Settings not found' });
      return;
    }

    res.json({
      exported: true,
      timestamp: new Date(),
      settings,
    });
  } catch (error) {
    logger.error('Export settings error:', error);
    next(error);
  }
};
