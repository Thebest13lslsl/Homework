import { google, classroom_v1 } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { GoogleTypes } from '../../types/google.types';
import { googleAuthService } from './auth.service';
import { logger } from '../../utils/logger';
import { parseGoogleDate } from '../../utils/helpers';

export class ClassroomService {
  private getClassroom(auth: OAuth2Client): classroom_v1.Classroom {
    return google.classroom({ version: 'v1', auth });
  }

  async listCourses(userId: string): Promise<GoogleTypes.ClassroomCourse[]> {
    const auth = await googleAuthService.getClientForUser(userId);
    const classroom = this.getClassroom(auth);

    const response = await classroom.courses.list({
      courseStates: ['ACTIVE'],
      pageSize: 50,
    });

    const courses: GoogleTypes.ClassroomCourse[] = (response.data.courses || []).map((c) => ({
      id: c.id!,
      name: c.name!,
      section: c.section || undefined,
      room: c.room || undefined,
      teacherName: undefined,
      courseState: c.courseState!,
      alternateLink: c.alternateLink!,
    }));

    // Fetch teacher names
    for (const course of courses) {
      try {
        const teachers = await classroom.courses.teachers.list({ courseId: course.id });
        const primaryTeacher = teachers.data.teachers?.[0];
        if (primaryTeacher?.profile?.name) {
          course.teacherName = primaryTeacher.profile.name.fullName || undefined;
        }
      } catch (error) {
        logger.warn(`Failed to fetch teachers for course ${course.id}`);
      }
    }

    return courses;
  }

  async getCourseWork(
    userId: string,
    courseId: string,
    pageSize: number = 20
  ): Promise<GoogleTypes.ClassroomAssignment[]> {
    const auth = await googleAuthService.getClientForUser(userId);
    const classroom = this.getClassroom(auth);

    const response = await classroom.courses.courseWork.list({
      courseId,
      pageSize,
      orderBy: 'dueDate asc',
    });

    return (response.data.courseWork || []).map((cw) => ({
      id: cw.id!,
      courseId: cw.courseId!,
      title: cw.title!,
      description: cw.description || undefined,
      dueDate: cw.dueDate ? {
        year: cw.dueDate.year!,
        month: cw.dueDate.month!,
        day: cw.dueDate.day!,
      } : undefined,
      dueTime: cw.dueTime ? {
        hours: cw.dueTime.hours || 0,
        minutes: cw.dueTime.minutes || 0,
      } : undefined,
      maxPoints: cw.maxPoints || undefined,
      state: cw.state!,
      alternateLink: cw.alternateLink!,
      materials: (cw.materials || []).map((m) => this.parseMaterial(m)),
    }));
  }

  async getAllCourseWork(userId: string): Promise<GoogleTypes.ClassroomAssignment[]> {
    const courses = await this.listCourses(userId);
    const allWork: GoogleTypes.ClassroomAssignment[] = [];

    for (const course of courses) {
      try {
        const work = await this.getCourseWork(userId, course.id);
        // Filter to only upcoming or recent assignments
        const now = new Date();
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

        for (const assignment of work) {
          const dueDate = parseGoogleDate(assignment.dueDate, assignment.dueTime);
          if (!dueDate || dueDate >= thirtyDaysAgo) {
            allWork.push(assignment);
          }
        }
      } catch (error) {
        logger.warn(`Failed to fetch coursework for course ${course.id}:`, error);
      }
    }

    return allWork;
  }

  async getSubmission(
    userId: string,
    courseId: string,
    courseWorkId: string
  ): Promise<classroom_v1.Schema$StudentSubmission | null> {
    const auth = await googleAuthService.getClientForUser(userId);
    const classroom = this.getClassroom(auth);

    const response = await classroom.courses.courseWork.studentSubmissions.list({
      courseId,
      courseWorkId,
      userId: 'me',
    });

    return response.data.studentSubmissions?.[0] || null;
  }

  async submitWork(
    userId: string,
    courseId: string,
    courseWorkId: string,
    driveFileId?: string
  ): Promise<void> {
    const auth = await googleAuthService.getClientForUser(userId);
    const classroom = this.getClassroom(auth);

    // Get student submission
    const submission = await this.getSubmission(userId, courseId, courseWorkId);
    if (!submission) {
      throw new Error('No submission found for this assignment');
    }

    // Attach drive file if provided
    if (driveFileId) {
      await classroom.courses.courseWork.studentSubmissions.modifyAttachments({
        courseId,
        courseWorkId,
        id: submission.id!,
        requestBody: {
          addAttachments: [{
            driveFile: { id: driveFileId },
          }],
        },
      });
    }

    // Turn in the submission
    await classroom.courses.courseWork.studentSubmissions.turnIn({
      courseId,
      courseWorkId,
      id: submission.id!,
    });

    logger.info(`Work submitted to Classroom: course=${courseId}, work=${courseWorkId}, user=${userId}`);
  }

  async getGrades(userId: string, courseId: string): Promise<{
    courseWorkId: string;
    title: string;
    grade: number | null;
    maxPoints: number;
  }[]> {
    const auth = await googleAuthService.getClientForUser(userId);
    const classroom = this.getClassroom(auth);

    const courseWork = await this.getCourseWork(userId, courseId, 100);
    const grades: { courseWorkId: string; title: string; grade: number | null; maxPoints: number }[] = [];

    for (const cw of courseWork) {
      const submission = await this.getSubmission(userId, courseId, cw.id);
      grades.push({
        courseWorkId: cw.id,
        title: cw.title,
        grade: submission?.assignedGrade ?? null,
        maxPoints: cw.maxPoints || 100,
      });
    }

    return grades;
  }

  private parseMaterial(material: classroom_v1.Schema$Material): GoogleTypes.ClassroomMaterial {
    const result: GoogleTypes.ClassroomMaterial = {};

    if (material.driveFile?.driveFile) {
      result.driveFile = {
        id: material.driveFile.driveFile.id!,
        title: material.driveFile.driveFile.title!,
        alternateLink: material.driveFile.driveFile.alternateLink!,
      };
    }
    if (material.youtubeVideo) {
      result.youtubeVideo = {
        id: material.youtubeVideo.id!,
        title: material.youtubeVideo.title!,
        alternateLink: material.youtubeVideo.alternateLink!,
      };
    }
    if (material.link) {
      result.link = {
        url: material.link.url!,
        title: material.link.title || material.link.url!,
      };
    }
    if (material.form) {
      result.form = {
        formUrl: material.form.formUrl!,
        title: material.form.title!,
      };
    }

    return result;
  }
}

export const classroomService = new ClassroomService();
