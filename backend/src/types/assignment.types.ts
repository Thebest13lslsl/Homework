export namespace AssignmentTypes {
  export type Source = 'GMAIL' | 'DRIVE' | 'CLASSROOM' | 'MANUAL';
  export type Status = 'PENDING' | 'IN_PROGRESS' | 'AI_GENERATING' | 'REVIEW' | 'SUBMITTED' | 'GRADED' | 'OVERDUE';
  export type Type = 'ESSAY' | 'MATH' | 'SCIENCE' | 'RESEARCH' | 'CODE' | 'READING' | 'OTHER';
  export type AIMode = 'TUTOR' | 'DRAFT' | 'FULL_SOLUTION';

  export interface CreateInput {
    title: string;
    description?: string;
    instructions?: string;
    type?: Type;
    source?: Source;
    sourceId?: string;
    sourceUrl?: string;
    courseName?: string;
    courseId?: string;
    dueDate?: string;
    estimatedTime?: number;
    difficulty?: number;
    priority?: number;
    tags?: string[];
    attachments?: string[];
  }

  export interface UpdateInput extends Partial<CreateInput> {
    status?: Status;
    aiMode?: AIMode;
  }

  export interface FilterParams {
    status?: Status;
    type?: Type;
    source?: Source;
    courseName?: string;
    dueBefore?: string;
    dueAfter?: string;
    search?: string;
  }

  export interface PriorityScore {
    assignmentId: string;
    score: number;
    factors: {
      deadlineProximity: number;
      difficulty: number;
      estimatedTime: number;
      weight: number;
    };
  }
}
