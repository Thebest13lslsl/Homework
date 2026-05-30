import { prisma } from '../config/database';
import { AssignmentTypes } from '../types/assignment.types';
import { PaginationParams } from '../types';
import { buildPaginatedResponse, hoursUntilDeadline } from '../utils/helpers';
import { APP_CONSTANTS } from '../config/constants';
import { logger } from '../utils/logger';
import { Prisma } from '@prisma/client';

export class AssignmentService {
  async create(userId: string, data: AssignmentTypes.CreateInput) {
    const assignment = await prisma.assignment.create({
      data: {
        userId,
        title: data.title,
        description: data.description,
        instructions: data.instructions,
        type: data.type || 'OTHER',
        source: data.source || 'MANUAL',
        sourceId: data.sourceId,
        sourceUrl: data.sourceUrl,
        courseName: data.courseName,
        courseId: data.courseId,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        estimatedTime: data.estimatedTime,
        difficulty: data.difficulty || 5,
        priority: data.priority || 5,
        tags: data.tags || [],
        attachments: data.attachments || [],
      },
    });

    logger.info(`Assignment created: ${assignment.id} by user ${userId}`);
    return assignment;
  }

  async update(id: string, userId: string, data: AssignmentTypes.UpdateInput) {
    const updateData: Prisma.AssignmentUpdateInput = {};

    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.instructions !== undefined) updateData.instructions = data.instructions;
    if (data.type !== undefined) updateData.type = data.type;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.aiMode !== undefined) updateData.aiMode = data.aiMode;
    if (data.courseName !== undefined) updateData.courseName = data.courseName;
    if (data.dueDate !== undefined) updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
    if (data.estimatedTime !== undefined) updateData.estimatedTime = data.estimatedTime;
    if (data.difficulty !== undefined) updateData.difficulty = data.difficulty;
    if (data.priority !== undefined) updateData.priority = data.priority;
    if (data.tags !== undefined) updateData.tags = data.tags;
    if (data.attachments !== undefined) updateData.attachments = data.attachments;

    return prisma.assignment.update({
      where: { id, userId },
      data: updateData,
    });
  }

  async delete(id: string, userId: string) {
    await prisma.assignment.delete({
      where: { id, userId },
    });
    logger.info(`Assignment deleted: ${id} by user ${userId}`);
  }

  async getById(id: string, userId: string) {
    return prisma.assignment.findFirst({
      where: { id, userId },
      include: {
        submissions: { orderBy: { createdAt: 'desc' }, take: 5 },
        grades: true,
        feedbacks: true,
        studyMaterials: true,
      },
    });
  }

  async list(userId: string, params: PaginationParams, filters?: AssignmentTypes.FilterParams) {
    const where: Prisma.AssignmentWhereInput = { userId };

    if (filters?.status) where.status = filters.status;
    if (filters?.type) where.type = filters.type;
    if (filters?.source) where.source = filters.source;
    if (filters?.courseName) where.courseName = { contains: filters.courseName, mode: 'insensitive' };
    if (filters?.dueBefore) where.dueDate = { ...where.dueDate as object, lte: new Date(filters.dueBefore) };
    if (filters?.dueAfter) where.dueDate = { ...where.dueDate as object, gte: new Date(filters.dueAfter) };
    if (filters?.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
        { courseName: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const [assignments, total] = await Promise.all([
      prisma.assignment.findMany({
        where,
        skip: (params.page - 1) * params.limit,
        take: params.limit,
        orderBy: { [params.sortBy || 'createdAt']: params.sortOrder || 'desc' },
        include: {
          submissions: { select: { id: true, status: true }, take: 1, orderBy: { createdAt: 'desc' } },
          grades: { select: { score: true, maxScore: true, percentage: true }, take: 1 },
        },
      }),
      prisma.assignment.count({ where }),
    ]);

    return buildPaginatedResponse(assignments, total, params);
  }

  async calculatePriorities(userId: string): Promise<AssignmentTypes.PriorityScore[]> {
    const assignments = await prisma.assignment.findMany({
      where: {
        userId,
        status: { in: ['PENDING', 'IN_PROGRESS'] },
      },
      include: { grades: true },
    });

    const weights = APP_CONSTANTS.PRIORITY_WEIGHTS;

    return assignments
      .map((assignment) => {
        // Deadline proximity (0-10, higher = more urgent)
        let deadlineScore = 5;
        if (assignment.dueDate) {
          const hours = hoursUntilDeadline(assignment.dueDate);
          if (hours <= 0) deadlineScore = 10;
          else if (hours <= 24) deadlineScore = 9;
          else if (hours <= 48) deadlineScore = 8;
          else if (hours <= 72) deadlineScore = 7;
          else if (hours <= 168) deadlineScore = 5;
          else deadlineScore = 3;
        }

        // Difficulty (1-10)
        const difficultyScore = assignment.difficulty || 5;

        // Estimated time (normalize to 0-10)
        const timeScore = assignment.estimatedTime
          ? Math.min(10, assignment.estimatedTime / 30)
          : 5;

        // Grade weight (based on course performance)
        const gradeWeight = assignment.grades.length > 0
          ? Math.min(10, (1 - (assignment.grades[0].percentage / 100)) * 10 + 5)
          : 5;

        const score =
          deadlineScore * weights.deadlineProximity +
          difficultyScore * weights.difficulty +
          timeScore * weights.estimatedTime +
          gradeWeight * weights.gradeWeight;

        return {
          assignmentId: assignment.id,
          score: Math.round(score * 100) / 100,
          factors: {
            deadlineProximity: deadlineScore,
            difficulty: difficultyScore,
            estimatedTime: timeScore,
            weight: gradeWeight,
          },
        };
      })
      .sort((a, b) => b.score - a.score);
  }

  async checkOverdue(userId: string): Promise<number> {
    const now = new Date();
    const result = await prisma.assignment.updateMany({
      where: {
        userId,
        dueDate: { lt: now },
        status: { in: ['PENDING', 'IN_PROGRESS'] },
      },
      data: { status: 'OVERDUE' },
    });
    if (result.count > 0) {
      logger.info(`Marked ${result.count} assignments as overdue for user ${userId}`);
    }
    return result.count;
  }

  async getUpcoming(userId: string, days: number = 7) {
    const now = new Date();
    const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    return prisma.assignment.findMany({
      where: {
        userId,
        dueDate: { gte: now, lte: future },
        status: { in: ['PENDING', 'IN_PROGRESS'] },
      },
      orderBy: { dueDate: 'asc' },
    });
  }

  async getStats(userId: string) {
    const [total, byStatus, byType, overdue] = await Promise.all([
      prisma.assignment.count({ where: { userId } }),
      prisma.assignment.groupBy({
        by: ['status'],
        where: { userId },
        _count: true,
      }),
      prisma.assignment.groupBy({
        by: ['type'],
        where: { userId },
        _count: true,
      }),
      prisma.assignment.count({
        where: { userId, status: 'OVERDUE' },
      }),
    ]);

    return {
      total,
      overdue,
      byStatus: Object.fromEntries(byStatus.map((s) => [s.status, s._count])),
      byType: Object.fromEntries(byType.map((t) => [t.type, t._count])),
    };
  }
}

export const assignmentService = new AssignmentService();
