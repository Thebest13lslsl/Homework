import { prisma } from '../config/database';
import { APP_CONSTANTS } from '../config/constants';
import { hoursUntilDeadline } from '../utils/helpers';
import { calendarService } from './google/calendar.service';
import { logger } from '../utils/logger';

interface ScheduleBlock {
  assignmentId: string;
  title: string;
  startTime: Date;
  endTime: Date;
  durationMinutes: number;
  priority: number;
}

interface StartNowAlert {
  assignmentId: string;
  title: string;
  hoursRemaining: number;
  estimatedHoursNeeded: number;
  urgency: 'critical' | 'high' | 'medium';
  message: string;
}

export class SchedulingService {
  async generateSmartSchedule(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<ScheduleBlock[]> {
    // Get pending assignments
    const assignments = await prisma.assignment.findMany({
      where: {
        userId,
        status: { in: ['PENDING', 'IN_PROGRESS'] },
        dueDate: { gte: startDate },
      },
      orderBy: { dueDate: 'asc' },
    });

    if (assignments.length === 0) return [];

    // Get existing schedule to avoid conflicts
    const existingSchedule = await prisma.schedule.findMany({
      where: {
        userId,
        startTime: { gte: startDate },
        endTime: { lte: endDate },
      },
    });

    // Get user preferences
    const settings = await prisma.setting.findMany({
      where: { userId, key: { in: ['workHoursStart', 'workHoursEnd', 'breakDuration'] } },
    });

    const workStart = this.getSettingValue(settings, 'workHoursStart', APP_CONSTANTS.DEFAULT_WORK_HOURS.start);
    const workEnd = this.getSettingValue(settings, 'workHoursEnd', APP_CONSTANTS.DEFAULT_WORK_HOURS.end);

    // Build available time slots
    const slots = this.buildAvailableSlots(startDate, endDate, workStart, workEnd, existingSchedule);

    // Score and sort assignments by priority
    const scoredAssignments = assignments.map((a) => ({
      id: a.id,
      title: a.title,
      estimatedMinutes: a.estimatedTime || 60,
      difficulty: a.difficulty || 5,
      dueDate: a.dueDate,
      priority: this.scorePriority(a),
    })).sort((a, b) => b.priority - a.priority);

    // Allocate assignments to slots
    const schedule: ScheduleBlock[] = [];
    const remainingSlots = [...slots];

    for (const assignment of scoredAssignments) {
      let remainingMinutes = assignment.estimatedMinutes;

      while (remainingMinutes > 0 && remainingSlots.length > 0) {
        const slotIndex = this.findBestSlot(remainingSlots, assignment, remainingMinutes);
        if (slotIndex === -1) break;

        const slot = remainingSlots[slotIndex];
        const slotDuration = (slot.end.getTime() - slot.start.getTime()) / 60000;
        const blockDuration = Math.min(
          remainingMinutes,
          slotDuration,
          APP_CONSTANTS.MAX_STUDY_BLOCK_MINUTES
        );

        if (blockDuration < APP_CONSTANTS.MIN_STUDY_BLOCK_MINUTES) {
          remainingSlots.splice(slotIndex, 1);
          continue;
        }

        const blockEnd = new Date(slot.start.getTime() + blockDuration * 60000);

        schedule.push({
          assignmentId: assignment.id,
          title: assignment.title,
          startTime: new Date(slot.start),
          endTime: blockEnd,
          durationMinutes: blockDuration,
          priority: assignment.priority,
        });

        remainingMinutes -= blockDuration;

        // Update or remove the slot
        if (blockEnd < slot.end) {
          // Add break then remaining slot
          const breakEnd = new Date(blockEnd.getTime() + 10 * 60000);
          if (breakEnd < slot.end) {
            remainingSlots[slotIndex] = { start: breakEnd, end: slot.end };
          } else {
            remainingSlots.splice(slotIndex, 1);
          }
        } else {
          remainingSlots.splice(slotIndex, 1);
        }
      }
    }

    return schedule.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
  }

  async saveSchedule(userId: string, blocks: ScheduleBlock[], syncToCalendar: boolean = false) {
    const saved = [];

    for (const block of blocks) {
      let calendarEventId: string | undefined;

      if (syncToCalendar) {
        try {
          calendarEventId = await calendarService.createStudyBlock(
            userId,
            block.title,
            block.startTime,
            block.endTime,
            block.title
          );
        } catch (error) {
          logger.warn(`Failed to sync schedule block to calendar:`, error);
        }
      }

      const schedule = await prisma.schedule.create({
        data: {
          userId,
          assignmentId: block.assignmentId,
          title: block.title,
          startTime: block.startTime,
          endTime: block.endTime,
          isAutoScheduled: true,
          calendarEventId,
        },
      });

      saved.push(schedule);
    }

    return saved;
  }

  async getSchedule(userId: string, startDate: Date, endDate: Date) {
    return prisma.schedule.findMany({
      where: {
        userId,
        startTime: { gte: startDate },
        endTime: { lte: endDate },
      },
      include: {
        assignment: {
          select: { id: true, title: true, type: true, dueDate: true, status: true },
        },
      },
      orderBy: { startTime: 'asc' },
    });
  }

  async getStartNowAlerts(userId: string): Promise<StartNowAlert[]> {
    const assignments = await prisma.assignment.findMany({
      where: {
        userId,
        status: { in: ['PENDING', 'IN_PROGRESS'] },
        dueDate: { not: null },
      },
    });

    const alerts: StartNowAlert[] = [];

    for (const assignment of assignments) {
      if (!assignment.dueDate) continue;

      const hoursRemaining = hoursUntilDeadline(assignment.dueDate);
      const estimatedHours = (assignment.estimatedTime || 60) / 60;

      // Factor in work hours (assume ~6 productive hours per day)
      const daysRemaining = hoursRemaining / 24;
      const productiveHoursRemaining = daysRemaining * 6;

      if (productiveHoursRemaining <= 0) continue;

      const urgencyRatio = estimatedHours / productiveHoursRemaining;

      let urgency: 'critical' | 'high' | 'medium' | null = null;
      let message = '';

      if (urgencyRatio >= 0.9) {
        urgency = 'critical';
        message = `Only ${Math.round(hoursRemaining)} hours until deadline and ~${Math.round(estimatedHours)} hours of work needed. Start immediately!`;
      } else if (urgencyRatio >= 0.6) {
        urgency = 'high';
        message = `Deadline in ${Math.round(hoursRemaining)} hours. With ~${Math.round(estimatedHours)} hours of work needed, you should start today.`;
      } else if (urgencyRatio >= 0.4) {
        urgency = 'medium';
        message = `Consider starting "${assignment.title}" soon. ${Math.round(daysRemaining)} days remaining with ~${Math.round(estimatedHours)} hours of work.`;
      }

      if (urgency) {
        alerts.push({
          assignmentId: assignment.id,
          title: assignment.title,
          hoursRemaining: Math.round(hoursRemaining * 10) / 10,
          estimatedHoursNeeded: Math.round(estimatedHours * 10) / 10,
          urgency,
          message,
        });
      }
    }

    return alerts.sort((a, b) => {
      const urgencyOrder = { critical: 0, high: 1, medium: 2 };
      return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
    });
  }

  async markComplete(scheduleId: string, userId: string) {
    return prisma.schedule.update({
      where: { id: scheduleId, userId },
      data: { completed: true },
    });
  }

  async deleteScheduleItem(scheduleId: string, userId: string) {
    const item = await prisma.schedule.findFirst({
      where: { id: scheduleId, userId },
    });

    if (!item) throw new Error('Schedule item not found');

    if (item.calendarEventId) {
      try {
        await calendarService.deleteEvent(userId, item.calendarEventId);
      } catch (error) {
        logger.warn(`Failed to delete calendar event ${item.calendarEventId}:`, error);
      }
    }

    await prisma.schedule.delete({ where: { id: scheduleId } });
  }

  private buildAvailableSlots(
    startDate: Date,
    endDate: Date,
    workStart: number,
    workEnd: number,
    existingSchedule: { startTime: Date; endTime: Date }[]
  ): { start: Date; end: Date }[] {
    const slots: { start: Date; end: Date }[] = [];
    const current = new Date(startDate);
    current.setHours(0, 0, 0, 0);

    while (current < endDate) {
      const dayStart = new Date(current);
      dayStart.setHours(workStart, 0, 0, 0);
      const dayEnd = new Date(current);
      dayEnd.setHours(workEnd, 0, 0, 0);

      if (dayStart >= startDate && dayEnd <= endDate) {
        // Remove conflicts with existing schedule
        const daySlots = this.subtractConflicts(
          { start: dayStart, end: dayEnd },
          existingSchedule.filter((s) =>
            s.startTime < dayEnd && s.endTime > dayStart
          )
        );
        slots.push(...daySlots);
      }

      current.setDate(current.getDate() + 1);
    }

    return slots;
  }

  private subtractConflicts(
    slot: { start: Date; end: Date },
    conflicts: { startTime: Date; endTime: Date }[]
  ): { start: Date; end: Date }[] {
    if (conflicts.length === 0) return [slot];

    const sorted = [...conflicts].sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
    const result: { start: Date; end: Date }[] = [];
    let currentStart = slot.start;

    for (const conflict of sorted) {
      if (conflict.startTime > currentStart) {
        result.push({ start: new Date(currentStart), end: new Date(conflict.startTime) });
      }
      if (conflict.endTime > currentStart) {
        currentStart = conflict.endTime;
      }
    }

    if (currentStart < slot.end) {
      result.push({ start: new Date(currentStart), end: new Date(slot.end) });
    }

    return result.filter((s) => (s.end.getTime() - s.start.getTime()) >= APP_CONSTANTS.MIN_STUDY_BLOCK_MINUTES * 60000);
  }

  private findBestSlot(
    slots: { start: Date; end: Date }[],
    assignment: { dueDate: Date | null; difficulty: number },
    remainingMinutes: number
  ): number {
    let bestIndex = -1;
    let bestScore = -1;

    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const slotMinutes = (slot.end.getTime() - slot.start.getTime()) / 60000;
      if (slotMinutes < APP_CONSTANTS.MIN_STUDY_BLOCK_MINUTES) continue;

      // Prefer earlier slots for urgent assignments
      let score = 100 - i;

      // Prefer slots that fit the remaining work well
      const fitRatio = Math.min(slotMinutes, remainingMinutes) / Math.max(slotMinutes, remainingMinutes);
      score += fitRatio * 50;

      // If assignment has deadline, prefer slots well before deadline
      if (assignment.dueDate) {
        const hoursBeforeDeadline = (assignment.dueDate.getTime() - slot.end.getTime()) / 3600000;
        if (hoursBeforeDeadline > 24) score += 20;
        else if (hoursBeforeDeadline > 0) score += 10;
        else score -= 100; // After deadline
      }

      if (score > bestScore) {
        bestScore = score;
        bestIndex = i;
      }
    }

    return bestIndex;
  }

  private scorePriority(assignment: {
    dueDate: Date | null;
    difficulty: number | null;
    estimatedTime: number | null;
    priority: number;
  }): number {
    let score = assignment.priority;

    if (assignment.dueDate) {
      const hours = hoursUntilDeadline(assignment.dueDate);
      if (hours <= 24) score += 10;
      else if (hours <= 48) score += 7;
      else if (hours <= 72) score += 5;
      else if (hours <= 168) score += 3;
    }

    score += (assignment.difficulty || 5) * 0.5;
    score += Math.min(5, (assignment.estimatedTime || 60) / 30);

    return score;
  }

  private getSettingValue(
    settings: { key: string; value: unknown }[],
    key: string,
    defaultValue: number
  ): number {
    const setting = settings.find((s) => s.key === key);
    if (setting && typeof setting.value === 'number') return setting.value;
    return defaultValue;
  }
}

export const schedulingService = new SchedulingService();
