import { prisma } from '../config/database';
import { driveService } from './google/drive.service';
import { classroomService } from './google/classroom.service';
import { gmailService } from './google/gmail.service';
import { logger } from '../utils/logger';

interface SubmitParams {
  assignmentId: string;
  userId: string;
  content?: string;
  fileUrl?: string;
  fileName?: string;
  target: 'DRIVE' | 'CLASSROOM' | 'GMAIL' | 'MANUAL';
  targetId?: string;
  aiGenerated?: boolean;
  aiMode?: 'TUTOR' | 'DRAFT' | 'FULL_SOLUTION';
  aiModelUsed?: string;
  originalityScore?: number;
  qualityScore?: number;
}

export class SubmissionService {
  async create(params: SubmitParams) {
    // Get current version count
    const versionCount = await prisma.submission.count({
      where: { assignmentId: params.assignmentId, userId: params.userId },
    });

    const submission = await prisma.submission.create({
      data: {
        assignmentId: params.assignmentId,
        userId: params.userId,
        content: params.content,
        fileUrl: params.fileUrl,
        fileName: params.fileName,
        target: params.target,
        targetId: params.targetId,
        version: versionCount + 1,
        aiGenerated: params.aiGenerated || false,
        aiMode: params.aiMode,
        aiModelUsed: params.aiModelUsed,
        originalityScore: params.originalityScore,
        qualityScore: params.qualityScore,
        status: 'DRAFT',
      },
    });

    logger.info(`Submission created: ${submission.id} v${submission.version} for assignment ${params.assignmentId}`);
    return submission;
  }

  async submit(submissionId: string, userId: string): Promise<{ success: boolean; url?: string }> {
    const submission = await prisma.submission.findFirst({
      where: { id: submissionId, userId },
      include: { assignment: true },
    });

    if (!submission) {
      throw new Error('Submission not found');
    }

    await prisma.submission.update({
      where: { id: submissionId },
      data: { status: 'UPLOADING' },
    });

    try {
      let resultUrl: string | undefined;

      switch (submission.target) {
        case 'DRIVE':
          resultUrl = await this.submitToDrive(userId, submission);
          break;
        case 'CLASSROOM':
          await this.submitToClassroom(userId, submission);
          break;
        case 'GMAIL':
          await this.submitViaGmail(userId, submission);
          break;
        case 'MANUAL':
          // No external submission needed
          break;
      }

      await prisma.submission.update({
        where: { id: submissionId },
        data: {
          status: 'SUBMITTED',
          submittedAt: new Date(),
          fileUrl: resultUrl || submission.fileUrl,
        },
      });

      // Update assignment status
      await prisma.assignment.update({
        where: { id: submission.assignmentId },
        data: { status: 'SUBMITTED' },
      });

      logger.info(`Submission ${submissionId} submitted to ${submission.target}`);
      return { success: true, url: resultUrl };
    } catch (error) {
      await prisma.submission.update({
        where: { id: submissionId },
        data: { status: 'FAILED' },
      });
      logger.error(`Submission ${submissionId} failed:`, error);
      throw error;
    }
  }

  async getByAssignment(assignmentId: string, userId: string) {
    return prisma.submission.findMany({
      where: { assignmentId, userId },
      orderBy: { version: 'desc' },
      include: { grade: true },
    });
  }

  async getById(id: string, userId: string) {
    return prisma.submission.findFirst({
      where: { id, userId },
      include: { assignment: true, grade: true },
    });
  }

  async getLatest(assignmentId: string, userId: string) {
    return prisma.submission.findFirst({
      where: { assignmentId, userId },
      orderBy: { version: 'desc' },
      include: { grade: true },
    });
  }

  private async submitToDrive(
    userId: string,
    submission: { content?: string | null; fileName?: string | null; assignment: { title: string } }
  ): Promise<string> {
    const content = submission.content || '';
    const fileName = submission.fileName || `${submission.assignment.title}.txt`;
    const mimeType = fileName.endsWith('.txt')
      ? 'text/plain'
      : fileName.endsWith('.md')
        ? 'text/markdown'
        : 'application/octet-stream';

    const file = await driveService.uploadFile(userId, {
      name: fileName,
      content,
      mimeType,
      description: `Submitted by HomeworkAI for: ${submission.assignment.title}`,
    });

    return file.webViewLink || `https://drive.google.com/file/d/${file.id}`;
  }

  private async submitToClassroom(
    userId: string,
    submission: {
      content?: string | null;
      targetId?: string | null;
      assignment: { courseId?: string | null; sourceId?: string | null; title: string }
    }
  ): Promise<void> {
    const courseId = submission.assignment.courseId;
    const courseWorkId = submission.assignment.sourceId || submission.targetId;

    if (!courseId || !courseWorkId) {
      throw new Error('Missing courseId or courseWorkId for Classroom submission');
    }

    // Upload to Drive first, then attach to Classroom
    let driveFileId: string | undefined;
    if (submission.content) {
      const file = await driveService.uploadFile(userId, {
        name: `${submission.assignment.title}.txt`,
        content: submission.content,
        mimeType: 'text/plain',
      });
      driveFileId = file.id;
    }

    await classroomService.submitWork(userId, courseId, courseWorkId, driveFileId);
  }

  private async submitViaGmail(
    userId: string,
    submission: {
      content?: string | null;
      targetId?: string | null;
      assignment: { title: string }
    }
  ): Promise<void> {
    const to = submission.targetId;
    if (!to) {
      throw new Error('No recipient email address specified for Gmail submission');
    }

    const subject = `Assignment Submission: ${submission.assignment.title}`;
    const body = `<p>Please find my submission for "${submission.assignment.title}" below.</p>
<hr/>
<div>${submission.content || 'See attached file.'}</div>
<hr/>
<p><small>Submitted via HomeworkAI</small></p>`;

    await gmailService.sendEmail(userId, to, subject, body);
  }
}

export const submissionService = new SubmissionService();
