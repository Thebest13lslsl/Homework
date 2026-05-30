export namespace AITypes {
  export type GeneratorType = 'essay' | 'math' | 'science' | 'research' | 'code' | 'reading';
  export type Mode = 'TUTOR' | 'DRAFT' | 'FULL_SOLUTION';

  export interface GenerationRequest {
    assignmentId: string;
    type: GeneratorType;
    mode: Mode;
    title: string;
    instructions: string;
    additionalContext?: string;
    gradeLevel?: number;
    wordCount?: number;
    style?: string;
    versions?: number;
    teacherPreferences?: TeacherPreferences;
  }

  export interface GenerationResult {
    id: string;
    assignmentId: string;
    content: string;
    mode: Mode;
    type: GeneratorType;
    version: number;
    qualityScore: QualityScore;
    metadata: GenerationMetadata;
    createdAt: Date;
  }

  export interface QualityScore {
    overall: number;
    originality: number;
    gradeLevelMatch: number;
    teacherStyleMatch: number;
    coherence: number;
    accuracy: number;
    completeness: number;
  }

  export interface GenerationMetadata {
    model: string;
    tokensUsed: number;
    generationTime: number;
    promptVersion: string;
  }

  export interface TeacherPreferences {
    writingStyle?: string;
    preferredFormat?: string;
    commonFeedback?: string[];
    gradingCriteria?: string;
    exampleWork?: string;
  }

  export interface TutorResponse {
    explanation: string;
    hints: string[];
    relatedConcepts: string[];
    practiceProblems?: string[];
    resources?: string[];
  }

  export interface StudyMaterialRequest {
    assignmentId?: string;
    topic: string;
    type: 'flashcards' | 'summary' | 'practice_quiz' | 'outline' | 'concept_map';
    gradeLevel?: number;
    depth?: 'basic' | 'intermediate' | 'advanced';
  }

  export interface Flashcard {
    front: string;
    back: string;
    difficulty: number;
    tags: string[];
  }

  export interface PracticeQuiz {
    questions: {
      question: string;
      options?: string[];
      answer: string;
      explanation: string;
      difficulty: number;
    }[];
  }
}
