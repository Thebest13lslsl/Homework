import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../index';

const prisma = new PrismaClient();

interface AuthRequest extends Request {
  user?: { id: string; email: string };
}

export const getStudyGroups = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const groups = await prisma.studyGroup.findMany({
      where: {
        members: {
          some: { userId: req.user.id },
        },
      },
      include: {
        members: {
          select: { userId: true, role: true, joinedAt: true },
        },
        materials: {
          select: { id: true, type: true, title: true },
          take: 5,
        },
      },
    });

    res.json(groups);
  } catch (error) {
    logger.error('Get study groups error:', error);
    next(error);
  }
};

export const createStudyGroup = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { name, description, subject } = req.body;

    if (!name) {
      res.status(400).json({ error: 'name is required' });
      return;
    }

    const group = await prisma.studyGroup.create({
      data: {
        id: uuidv4(),
        creatorId: req.user.id,
        name,
        description,
        subject,
      },
    });

    // Add creator as owner
    await prisma.studyGroupMember.create({
      data: {
        id: uuidv4(),
        groupId: group.id,
        userId: req.user.id,
        role: 'owner',
      },
    });

    res.status(201).json(group);
  } catch (error) {
    logger.error('Create study group error:', error);
    next(error);
  }
};

export const getStudyGroup = async (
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

    const group = await prisma.studyGroup.findFirst({
      where: {
        id,
        members: {
          some: { userId: req.user.id },
        },
      },
      include: {
        creator: {
          select: { id: true, name: true, email: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, profileImage: true },
            },
          },
        },
        materials: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    if (!group) {
      res.status(404).json({ error: 'Study group not found' });
      return;
    }

    res.json(group);
  } catch (error) {
    logger.error('Get study group error:', error);
    next(error);
  }
};

export const updateStudyGroup = async (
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
    const { name, description, subject } = req.body;

    // Check if user is owner
    const group = await prisma.studyGroup.findFirst({
      where: { id, creatorId: req.user.id },
    });

    if (!group) {
      res.status(403).json({ error: 'Not authorized to update this group' });
      return;
    }

    const updated = await prisma.studyGroup.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(subject && { subject }),
      },
    });

    res.json(updated);
  } catch (error) {
    logger.error('Update study group error:', error);
    next(error);
  }
};

export const deleteStudyGroup = async (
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

    const group = await prisma.studyGroup.findFirst({
      where: { id, creatorId: req.user.id },
    });

    if (!group) {
      res.status(403).json({ error: 'Not authorized to delete this group' });
      return;
    }

    await prisma.studyGroup.delete({
      where: { id },
    });

    res.json({ message: 'Study group deleted successfully' });
  } catch (error) {
    logger.error('Delete study group error:', error);
    next(error);
  }
};

export const addMember = async (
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
    const { email, role = 'member' } = req.body;

    if (!email) {
      res.status(400).json({ error: 'email is required' });
      return;
    }

    // Check if user is member of group
    const membership = await prisma.studyGroupMember.findFirst({
      where: {
        groupId: id,
        userId: req.user.id,
      },
    });

    if (!membership) {
      res.status(403).json({ error: 'Not a member of this group' });
      return;
    }

    const newUser = await prisma.user.findUnique({
      where: { email },
    });

    if (!newUser) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Check if already a member
    const existingMember = await prisma.studyGroupMember.findFirst({
      where: {
        groupId: id,
        userId: newUser.id,
      },
    });

    if (existingMember) {
      res.status(400).json({ error: 'User is already a member' });
      return;
    }

    const member = await prisma.studyGroupMember.create({
      data: {
        id: uuidv4(),
        groupId: id,
        userId: newUser.id,
        role,
      },
    });

    res.status(201).json(member);
  } catch (error) {
    logger.error('Add member error:', error);
    next(error);
  }
};

export const removeMember = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id, memberId } = req.params;

    // Check if user is owner
    const group = await prisma.studyGroup.findFirst({
      where: { id, creatorId: req.user.id },
    });

    if (!group) {
      res.status(403).json({ error: 'Not authorized' });
      return;
    }

    await prisma.studyGroupMember.deleteMany({
      where: {
        groupId: id,
        userId: memberId,
      },
    });

    res.json({ message: 'Member removed successfully' });
  } catch (error) {
    logger.error('Remove member error:', error);
    next(error);
  }
};

export const shareAssignment = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { groupId, assignmentId } = req.body;

    if (!groupId || !assignmentId) {
      res.status(400).json({ error: 'groupId and assignmentId are required' });
      return;
    }

    // Check if user is member of group
    const membership = await prisma.studyGroupMember.findFirst({
      where: {
        groupId,
        userId: req.user.id,
      },
    });

    if (!membership) {
      res.status(403).json({ error: 'Not a member of this group' });
      return;
    }

    // Check if user owns the assignment
    const assignment = await prisma.assignment.findFirst({
      where: { id: assignmentId, userId: req.user.id },
    });

    if (!assignment) {
      res.status(404).json({ error: 'Assignment not found' });
      return;
    }

    // Create study material to share
    const material = await prisma.studyMaterial.create({
      data: {
        id: uuidv4(),
        userId: req.user.id,
        type: 'shared_assignment',
        title: `Shared: ${assignment.title}`,
        content: assignment.description || 'Assignment shared with group',
        assignmentId,
        groupId,
      },
    });

    res.status(201).json(material);
  } catch (error) {
    logger.error('Share assignment error:', error);
    next(error);
  }
};

export const shareMaterial = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.id) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { groupId, materialId } = req.body;

    if (!groupId || !materialId) {
      res.status(400).json({ error: 'groupId and materialId are required' });
      return;
    }

    // Check if user is member of group
    const membership = await prisma.studyGroupMember.findFirst({
      where: {
        groupId,
        userId: req.user.id,
      },
    });

    if (!membership) {
      res.status(403).json({ error: 'Not a member of this group' });
      return;
    }

    const material = await prisma.studyMaterial.findFirst({
      where: { id: materialId, userId: req.user.id },
    });

    if (!material) {
      res.status(404).json({ error: 'Study material not found' });
      return;
    }

    const updated = await prisma.studyMaterial.update({
      where: { id: materialId },
      data: { groupId },
    });

    res.json(updated);
  } catch (error) {
    logger.error('Share material error:', error);
    next(error);
  }
};

export const getGroupMaterials = async (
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
    const { type } = req.query;

    // Check if user is member of group
    const membership = await prisma.studyGroupMember.findFirst({
      where: {
        groupId: id,
        userId: req.user.id,
      },
    });

    if (!membership) {
      res.status(403).json({ error: 'Not a member of this group' });
      return;
    }

    const where: any = { groupId: id };
    if (type) {
      where.type = type;
    }

    const materials = await prisma.studyMaterial.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(materials);
  } catch (error) {
    logger.error('Get group materials error:', error);
    next(error);
  }
};
