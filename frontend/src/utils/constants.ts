export const SUBJECTS = [
  'Mathematics',
  'English',
  'Science',
  'History',
  'Computer Science',
  'Physics',
  'Chemistry',
  'Biology',
  'Literature',
  'Art',
  'Music',
  'Foreign Language',
  'Social Studies',
  'Economics',
  'Philosophy',
] as const;

export const ASSIGNMENT_TYPES = [
  { value: 'essay', label: 'Essay', icon: 'FileText' },
  { value: 'math', label: 'Math Problem Set', icon: 'Calculator' },
  { value: 'science_lab', label: 'Science Lab Report', icon: 'FlaskConical' },
  { value: 'research', label: 'Research Paper', icon: 'Search' },
  { value: 'coding', label: 'Coding Assignment', icon: 'Code' },
  { value: 'reading', label: 'Reading Assignment', icon: 'BookOpen' },
  { value: 'worksheet', label: 'Worksheet', icon: 'ClipboardList' },
  { value: 'presentation', label: 'Presentation', icon: 'Presentation' },
  { value: 'other', label: 'Other', icon: 'MoreHorizontal' },
] as const;

export const PRIORITY_LEVELS = [
  { value: 'critical', label: 'Critical', color: 'red' },
  { value: 'high', label: 'High', color: 'orange' },
  { value: 'medium', label: 'Medium', color: 'yellow' },
  { value: 'low', label: 'Low', color: 'green' },
] as const;

export const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending', color: 'slate' },
  { value: 'in_progress', label: 'In Progress', color: 'blue' },
  { value: 'ai_generated', label: 'AI Generated', color: 'violet' },
  { value: 'reviewing', label: 'Reviewing', color: 'amber' },
  { value: 'submitted', label: 'Submitted', color: 'emerald' },
  { value: 'graded', label: 'Graded', color: 'green' },
  { value: 'overdue', label: 'Overdue', color: 'red' },
] as const;

export const AI_MODES = [
  {
    value: 'tutor',
    label: 'Tutor Mode',
    description: 'Guides you through the problem with hints and explanations. Best for learning.',
    color: 'emerald',
    risk: 'low',
    recommended: true,
  },
  {
    value: 'draft',
    label: 'Draft Mode',
    description: 'Creates a rough draft you can edit and personalize. Good balance of help.',
    color: 'amber',
    risk: 'medium',
    recommended: false,
  },
  {
    value: 'full_solution',
    label: 'Full Solution',
    description: 'Generates a complete solution. Review carefully before submitting.',
    color: 'red',
    risk: 'high',
    recommended: false,
  },
] as const;

export const SOURCE_COLORS: Record<string, { bg: string; text: string; icon: string }> = {
  gmail: { bg: 'bg-red-500/10', text: 'text-red-400', icon: 'Mail' },
  drive: { bg: 'bg-blue-500/10', text: 'text-blue-400', icon: 'HardDrive' },
  classroom: { bg: 'bg-green-500/10', text: 'text-green-400', icon: 'GraduationCap' },
  manual: { bg: 'bg-slate-500/10', text: 'text-slate-400', icon: 'PenLine' },
};

export const CHART_COLORS = {
  primary: '#6366f1',
  secondary: '#8b5cf6',
  tertiary: '#a78bfa',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
  palette: ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899', '#14b8a6'],
};

export const TONE_OPTIONS = [
  { value: 'casual', label: 'Casual' },
  { value: 'professional', label: 'Professional' },
  { value: 'academic', label: 'Academic' },
] as const;

export const LENGTH_OPTIONS = [
  { value: 'short', label: 'Short' },
  { value: 'medium', label: 'Medium' },
  { value: 'detailed', label: 'Detailed' },
] as const;

export const COMPLEXITY_OPTIONS = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'advanced', label: 'Advanced' },
] as const;

export const LANGUAGES = [
  'English',
  'Spanish',
  'French',
  'German',
  'Chinese',
  'Japanese',
  'Korean',
  'Portuguese',
  'Italian',
  'Russian',
] as const;

export const GRADE_LEVELS = [
  '6th Grade',
  '7th Grade',
  '8th Grade',
  '9th Grade (Freshman)',
  '10th Grade (Sophomore)',
  '11th Grade (Junior)',
  '12th Grade (Senior)',
  'College Freshman',
  'College Sophomore',
  'College Junior',
  'College Senior',
  'Graduate',
] as const;

export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
export const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost:3001';

export const NOTIFICATION_DURATION = 4000; // 4 seconds
export const DEBOUNCE_DELAY = 300; // 300ms
