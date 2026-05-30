import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8).max(128),
  name: z.string().min(1).max(100),
  gradeLevel: z.number().int().min(1).max(16).optional(),
  school: z.string().max(200).optional(),
  timezone: z.string().optional(),
});

export const createAssignmentSchema = z.object({
  title: z.string().min(1, 'Title is required').max(500),
  description: z.string().max(5000).optional(),
  instructions: z.string().max(10000).optional(),
  type: z.enum(['ESSAY', 'MATH', 'SCIENCE', 'RESEARCH', 'CODE', 'READING', 'OTHER']).optional(),
  source: z.enum(['GMAIL', 'DRIVE', 'CLASSROOM', 'MANUAL']).optional(),
  sourceId: z.string().optional(),
  sourceUrl: z.string().url().optional().or(z.literal('')),
  courseName: z.string().max(200).optional(),
  courseId: z.string().optional(),
  dueDate: z.string().datetime().optional(),
  estimatedTime: z.number().int().min(1).max(1440).optional(),
  difficulty: z.number().int().min(1).max(10).optional(),
  priority: z.number().int().min(1).max(10).optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  attachments: z.array(z.string().url()).max(10).optional(),
});

export const updateAssignmentSchema = createAssignmentSchema.partial().extend({
  status: z.enum(['PENDING', 'IN_PROGRESS', 'AI_GENERATING', 'REVIEW', 'SUBMITTED', 'GRADED', 'OVERDUE']).optional(),
  aiMode: z.enum(['TUTOR', 'DRAFT', 'FULL_SOLUTION']).optional(),
});

export const aiGenerationSchema = z.object({
  assignmentId: z.string().uuid(),
  type: z.enum(['essay', 'math', 'science', 'research', 'code', 'reading']),
  mode: z.enum(['TUTOR', 'DRAFT', 'FULL_SOLUTION']),
  title: z.string().min(1).max(500),
  instructions: z.string().min(1).max(10000),
  additionalContext: z.string().max(5000).optional(),
  gradeLevel: z.number().int().min(1).max(16).optional(),
  wordCount: z.number().int().min(50).max(10000).optional(),
  style: z.string().max(500).optional(),
  versions: z.number().int().min(1).max(3).optional(),
});

export const submissionSchema = z.object({
  assignmentId: z.string().uuid(),
  content: z.string().optional(),
  fileUrl: z.string().url().optional(),
  fileName: z.string().optional(),
  target: z.enum(['DRIVE', 'CLASSROOM', 'GMAIL', 'MANUAL']),
  targetId: z.string().optional(),
});

export const scheduleSchema = z.object({
  assignmentId: z.string().uuid().optional(),
  title: z.string().min(1).max(200),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  isAutoScheduled: z.boolean().optional(),
});

export const studyMaterialSchema = z.object({
  assignmentId: z.string().uuid().optional(),
  topic: z.string().min(1).max(500),
  type: z.enum(['flashcards', 'summary', 'practice_quiz', 'outline', 'concept_map']),
  gradeLevel: z.number().int().min(1).max(16).optional(),
  depth: z.enum(['basic', 'intermediate', 'advanced']).optional(),
});

export const createGroupSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  maxMembers: z.number().int().min(2).max(50).optional(),
});

export const settingSchema = z.object({
  key: z.string().min(1).max(100),
  value: z.unknown(),
});

export const paginationSchema = z.object({
  page: z.string().regex(/^\d+$/).optional(),
  limit: z.string().regex(/^\d+$/).optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

export const gradeSchema = z.object({
  assignmentId: z.string().uuid(),
  submissionId: z.string().uuid().optional(),
  score: z.number().min(0),
  maxScore: z.number().min(0).optional(),
  weight: z.number().min(0).max(10).optional(),
  courseName: z.string().optional(),
  feedback: z.string().optional(),
  gradedAt: z.string().datetime().optional(),
});
