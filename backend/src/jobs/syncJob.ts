import { PrismaClient } from '@prisma/client';
import { Job } from 'bull';
import { google } from 'googleapis';
import { logger } from '../index';

const prisma = new PrismaClient();

interface SyncJobData {
  userId: string;
  source: string;
  timestamp: Date;
}

export const processSyncJob = async (job: Job<SyncJobData>) => {
  const { userId, source } = job.data;

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.googleAccessToken) {
      throw new Error('User not found or Google account not connected');
    }

    // Update job progress
    job.progress(10);

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    oauth2Client.setCredentials({
      access_token: user.googleAccessToken,
      refresh_token: user.googleRefreshToken,
    });

    let syncedCount = 0;

    // Sync Google Classroom
    if (source === 'all' || source === 'classroom') {
      syncedCount += await syncClassroom(userId, oauth2Client);
      job.progress(35);
    }

    // Sync Gmail
    if (source === 'all' || source === 'gmail') {
      syncedCount += await syncGmail(userId, oauth2Client);
      job.progress(60);
    }

    // Sync Google Drive
    if (source === 'all' || source === 'drive') {
      syncedCount += await syncDrive(userId, oauth2Client);
      job.progress(85);
    }

    // Log the sync
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'sync',
        resource: 'assignment',
        details: {
          source,
          syncedCount,
          timestamp: new Date(),
        },
      },
    });

    job.progress(100);

    logger.info(`Sync completed for user ${userId}:`, { syncedCount, source });

    return {
      success: true,
      syncedCount,
      source,
    };
  } catch (error) {
    logger.error(`Sync job failed for user ${job.data.userId}:`, error);
    throw error;
  }
};

async function syncClassroom(userId: string, oauth2Client: any): Promise<number> {
  try {
    const classroom = google.classroom({ version: 'v1', auth: oauth2Client });

    const courses = await classroom.courses.list({
      pageSize: 10,
    });

    let syncedCount = 0;

    if (!courses.data.courses) return 0;

    for (const course of courses.data.courses) {
      const coursework = await classroom.courses.courseWork.list({
        courseId: course.id!,
      });

      if (!coursework.data.courseWork) continue;

      for (const work of coursework.data.courseWork) {
        const existingAssignment = await prisma.assignment.findFirst({
          where: {
            userId,
            sourceId: work.id,
          },
        });

        if (!existingAssignment) {
          await prisma.assignment.create({
            data: {
              id: `${userId}-${work.id}`,
              userId,
              title: work.title || 'Untitled',
              description: work.description,
              source: 'CLASSROOM',
              sourceId: work.id,
              dueDate: work.dueDate ? new Date(`${work.dueDate.year}-${work.dueDate.month}-${work.dueDate.day}`) : new Date(),
              subject: course.name,
              class: course.name,
            },
          });

          syncedCount++;
        }
      }
    }

    return syncedCount;
  } catch (error) {
    logger.error('Classroom sync error:', error);
    return 0;
  }
}

async function syncGmail(userId: string, oauth2Client: any): Promise<number> {
  try {
    const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

    const messages = await gmail.users.messages.list({
      userId: 'me',
      q: 'has:attachment filename:(pdf|doc|docx|xls|xlsx|ppt|pptx)',
      maxResults: 10,
    });

    let syncedCount = 0;

    if (!messages.data.messages) return 0;

    for (const message of messages.data.messages) {
      const msg = await gmail.users.messages.get({
        userId: 'me',
        id: message.id!,
      });

      const subject = msg.data.payload?.headers?.find(h => h.name === 'Subject')?.value;

      if (subject) {
        const existingAssignment = await prisma.assignment.findFirst({
          where: {
            userId,
            sourceId: message.id,
          },
        });

        if (!existingAssignment) {
          await prisma.assignment.create({
            data: {
              id: `${userId}-${message.id}`,
              userId,
              title: subject,
              source: 'GMAIL',
              sourceId: message.id,
              dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Default 1 week from now
            },
          });

          syncedCount++;
        }
      }
    }

    return syncedCount;
  } catch (error) {
    logger.error('Gmail sync error:', error);
    return 0;
  }
}

async function syncDrive(userId: string, oauth2Client: any): Promise<number> {
  try {
    const drive = google.drive({ version: 'v3', auth: oauth2Client });

    const files = await drive.files.list({
      q: "mimeType='application/vnd.google-apps.document' or mimeType='application/vnd.google-apps.spreadsheet'",
      pageSize: 10,
    });

    let syncedCount = 0;

    if (!files.data.files) return 0;

    for (const file of files.data.files) {
      const existingAssignment = await prisma.assignment.findFirst({
        where: {
          userId,
          sourceId: file.id,
        },
      });

      if (!existingAssignment) {
        await prisma.assignment.create({
          data: {
            id: `${userId}-${file.id}`,
            userId,
            title: file.name || 'Untitled',
            source: 'DRIVE',
            sourceId: file.id,
            sourceUrl: file.webViewLink,
            dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // Default 2 weeks from now
          },
        });

        syncedCount++;
      }
    }

    return syncedCount;
  } catch (error) {
    logger.error('Drive sync error:', error);
    return 0;
  }
}
