import { google, calendar_v3 } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { GoogleTypes } from '../../types/google.types';
import { googleAuthService } from './auth.service';
import { logger } from '../../utils/logger';

export class CalendarService {
  private getCalendar(auth: OAuth2Client): calendar_v3.Calendar {
    return google.calendar({ version: 'v3', auth });
  }

  async createEvent(
    userId: string,
    event: GoogleTypes.CalendarEvent
  ): Promise<string> {
    const auth = await googleAuthService.getClientForUser(userId);
    const calendar = this.getCalendar(auth);

    const response = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: {
        summary: event.summary,
        description: event.description,
        start: event.start,
        end: event.end,
        reminders: event.reminders || {
          useDefault: false,
          overrides: [
            { method: 'popup', minutes: 30 },
            { method: 'popup', minutes: 1440 },
          ],
        },
        colorId: event.colorId,
      },
    });

    logger.info(`Calendar event created: ${response.data.id} for user ${userId}`);
    return response.data.id!;
  }

  async updateEvent(
    userId: string,
    eventId: string,
    event: Partial<GoogleTypes.CalendarEvent>
  ): Promise<void> {
    const auth = await googleAuthService.getClientForUser(userId);
    const calendar = this.getCalendar(auth);

    await calendar.events.patch({
      calendarId: 'primary',
      eventId,
      requestBody: {
        summary: event.summary,
        description: event.description,
        start: event.start,
        end: event.end,
        colorId: event.colorId,
      },
    });

    logger.info(`Calendar event updated: ${eventId} for user ${userId}`);
  }

  async deleteEvent(userId: string, eventId: string): Promise<void> {
    const auth = await googleAuthService.getClientForUser(userId);
    const calendar = this.getCalendar(auth);

    await calendar.events.delete({
      calendarId: 'primary',
      eventId,
    });

    logger.info(`Calendar event deleted: ${eventId} for user ${userId}`);
  }

  async listEvents(
    userId: string,
    timeMin: Date,
    timeMax: Date
  ): Promise<GoogleTypes.CalendarEvent[]> {
    const auth = await googleAuthService.getClientForUser(userId);
    const calendar = this.getCalendar(auth);

    const response = await calendar.events.list({
      calendarId: 'primary',
      timeMin: timeMin.toISOString(),
      timeMax: timeMax.toISOString(),
      singleEvents: true,
      orderBy: 'startTime',
      maxResults: 100,
    });

    return (response.data.items || []).map((event) => ({
      id: event.id || undefined,
      summary: event.summary || '',
      description: event.description || undefined,
      start: {
        dateTime: event.start?.dateTime || event.start?.date || '',
        timeZone: event.start?.timeZone || 'UTC',
      },
      end: {
        dateTime: event.end?.dateTime || event.end?.date || '',
        timeZone: event.end?.timeZone || 'UTC',
      },
      colorId: event.colorId || undefined,
    }));
  }

  async syncDeadlines(
    userId: string,
    assignments: { id: string; title: string; dueDate: Date; courseName?: string }[]
  ): Promise<Map<string, string>> {
    const eventMap = new Map<string, string>();

    for (const assignment of assignments) {
      const timezone = 'America/New_York'; // Would come from user settings
      const event: GoogleTypes.CalendarEvent = {
        summary: `[Due] ${assignment.title}`,
        description: `Assignment deadline${assignment.courseName ? ` for ${assignment.courseName}` : ''}\n\nManaged by HomeworkAI`,
        start: {
          dateTime: assignment.dueDate.toISOString(),
          timeZone: timezone,
        },
        end: {
          dateTime: new Date(assignment.dueDate.getTime() + 30 * 60 * 1000).toISOString(),
          timeZone: timezone,
        },
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'popup', minutes: 60 },
            { method: 'popup', minutes: 1440 },
          ],
        },
        colorId: '4', // Flamingo (pink/red for deadlines)
      };

      try {
        const eventId = await this.createEvent(userId, event);
        eventMap.set(assignment.id, eventId);
      } catch (error) {
        logger.warn(`Failed to create calendar event for assignment ${assignment.id}:`, error);
      }
    }

    return eventMap;
  }

  async createStudyBlock(
    userId: string,
    title: string,
    start: Date,
    end: Date,
    assignmentTitle?: string
  ): Promise<string> {
    const timezone = 'America/New_York';
    const event: GoogleTypes.CalendarEvent = {
      summary: `[Study] ${title}`,
      description: assignmentTitle
        ? `Study session for: ${assignmentTitle}\n\nScheduled by HomeworkAI`
        : 'Study session scheduled by HomeworkAI',
      start: { dateTime: start.toISOString(), timeZone: timezone },
      end: { dateTime: end.toISOString(), timeZone: timezone },
      colorId: '9', // Blueberry (blue for study blocks)
    };

    return this.createEvent(userId, event);
  }
}

export const calendarService = new CalendarService();
