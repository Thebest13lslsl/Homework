export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  gradeLevel: string;
  googleId?: string;
  role: 'student' | 'teacher' | 'admin';
  connectedServices: ConnectedService[];
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface ConnectedService {
  service: 'gmail' | 'drive' | 'classroom';
  connected: boolean;
  lastSync?: string;
  email?: string;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  notifications: boolean;
  emailAlerts: boolean;
  deadlineReminders: boolean;
  reminderHours: number;
  defaultAIMode: AIMode;
  language: string;
}

export type AssignmentSource = 'gmail' | 'drive' | 'classroom' | 'manual';
export type AssignmentStatus = 'pending' | 'in_progress' | 'ai_generated' | 'reviewing' | 'submitted' | 'graded' | 'overdue';
export type AssignmentPriority = 'critical' | 'high' | 'medium' | 'low';
export type AssignmentType = 'essay' | 'math' | 'science_lab' | 'research' | 'coding' | 'reading' | 'worksheet' | 'presentation' | 'other';

export interface Assignment {
  id: string;
  userId: string;
  title: string;
  description: string;
  subject: string;
  type: AssignmentType;
  source: AssignmentSource;
  sourceId?: string;
  status: AssignmentStatus;
  priority: AssignmentPriority;
  deadline: string;
  estimatedTime?: number;
  attachments: Attachment[];
  aiGenerated: boolean;
  aiVersions: AIVersion[];
  currentVersion?: number;
  qualityScore?: QualityScore;
  grade?: Grade;
  feedback?: Feedback;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  url: string;
  size: number;
}

export interface AIVersion {
  version: number;
  content: string;
  mode: AIMode;
  qualityScore: QualityScore;
  generatedAt: string;
  customization: AICustomization;
}

export interface Submission {
  id: string;
  assignmentId: string;
  platform: 'drive' | 'classroom' | 'gmail';
  status: 'pending' | 'submitting' | 'submitted' | 'failed';
  submittedAt?: string;
  platformUrl?: string;
  error?: string;
}

export interface Grade {
  score: number;
  maxScore: number;
  percentage: number;
  letterGrade: string;
  gradedAt: string;
  gradedBy?: string;
}

export interface Feedback {
  id: string;
  assignmentId: string;
  content: string;
  strengths: string[];
  improvements: string[];
  teacherComments?: string;
  createdAt: string;
}

export interface StudyGroup {
  id: string;
  name: string;
  description: string;
  members: GroupMember[];
  resources: SharedResource[];
  createdBy: string;
  createdAt: string;
}

export interface GroupMember {
  userId: string;
  name: string;
  avatar?: string;
  role: 'owner' | 'admin' | 'member';
  joinedAt: string;
}

export interface SharedResource {
  id: string;
  name: string;
  type: string;
  url: string;
  sharedBy: string;
  sharedAt: string;
}

export interface StudyMaterial {
  id: string;
  assignmentId?: string;
  subject: string;
  type: 'flashcard' | 'quiz' | 'guide' | 'summary';
  title: string;
  content: FlashcardContent[] | QuizContent[] | string;
  createdAt: string;
}

export interface FlashcardContent {
  id: string;
  front: string;
  back: string;
  mastered: boolean;
}

export interface QuizContent {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Schedule {
  id: string;
  assignmentId: string;
  suggestedStart: string;
  suggestedEnd: string;
  duration: number;
  priority: number;
  accepted: boolean;
  reason: string;
}

export interface AnalyticsData {
  overview: {
    totalAssignments: number;
    completed: number;
    overdue: number;
    aiGenerated: number;
    averageGrade: number;
    completionRate: number;
  };
  gradeTrends: GradeTrend[];
  subjectBreakdown: SubjectStats[];
  timeAnalysis: TimeEntry[];
  predictions: GradePrediction[];
  weaknesses: WeaknessArea[];
}

export interface GradeTrend {
  date: string;
  grade: number;
  subject: string;
}

export interface SubjectStats {
  subject: string;
  averageGrade: number;
  totalAssignments: number;
  completed: number;
  aiUsage: number;
}

export interface TimeEntry {
  date: string;
  subject: string;
  hours: number;
}

export interface GradePrediction {
  subject: string;
  currentGrade: number;
  predictedGrade: number;
  trend: 'up' | 'down' | 'stable';
  confidence: number;
}

export interface WeaknessArea {
  subject: string;
  topic: string;
  score: number;
  suggestion: string;
}

export interface AIGenerationRequest {
  assignmentId: string;
  mode: AIMode;
  customization: AICustomization;
}

export interface AIGenerationResponse {
  content: string;
  version: number;
  qualityScore: QualityScore;
  mode: AIMode;
  generatedAt: string;
}

export type AIMode = 'tutor' | 'draft' | 'full_solution';

export interface AICustomization {
  tone: 'casual' | 'professional' | 'academic';
  length: 'short' | 'medium' | 'detailed';
  complexity: 'easy' | 'medium' | 'advanced';
  language: string;
  additionalInstructions?: string;
}

export interface QualityScore {
  overall: number;
  originality: number;
  gradeMatch: number;
  teacherStyleMatch: number;
  grammarScore: number;
  coherenceScore: number;
}

export interface Notification {
  id: string;
  type: 'deadline' | 'grade' | 'sync' | 'ai_complete' | 'collaboration' | 'system';
  title: string;
  message: string;
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  groupId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  timestamp: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  type: 'deadline' | 'study' | 'review';
  assignmentId?: string;
  color: string;
}
