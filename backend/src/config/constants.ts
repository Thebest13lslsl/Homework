export const APP_CONSTANTS = {
  APP_NAME: 'HomeworkAI',
  API_PREFIX: '/api',

  // Pagination defaults
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,

  // AI Generation
  MAX_VERSIONS_PER_REQUEST: 3,
  MAX_WORD_COUNT: 10000,
  DEFAULT_WORD_COUNT: 500,
  AI_GENERATION_TIMEOUT_MS: 120000,

  // Rate Limits
  GENERAL_RATE_LIMIT: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },
  AI_RATE_LIMIT: {
    windowMs: parseInt(process.env.AI_RATE_LIMIT_WINDOW_MS || '60000', 10),
    max: parseInt(process.env.AI_RATE_LIMIT_MAX_REQUESTS || '10', 10),
  },

  // JWT
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '15m',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  // Google
  GOOGLE_SCOPES: [
    'https://www.googleapis.com/auth/userinfo.profile',
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/classroom.courses.readonly',
    'https://www.googleapis.com/auth/classroom.coursework.me',
    'https://www.googleapis.com/auth/classroom.coursework.students',
    'https://www.googleapis.com/auth/drive',
    'https://www.googleapis.com/auth/drive.file',
    'https://www.googleapis.com/auth/gmail.readonly',
    'https://www.googleapis.com/auth/gmail.send',
    'https://www.googleapis.com/auth/calendar',
  ],

  // Scheduling
  PRIORITY_WEIGHTS: {
    deadlineProximity: 0.4,
    difficulty: 0.25,
    estimatedTime: 0.2,
    gradeWeight: 0.15,
  },
  MIN_STUDY_BLOCK_MINUTES: 30,
  MAX_STUDY_BLOCK_MINUTES: 120,
  DEFAULT_WORK_HOURS: { start: 15, end: 22 },

  // WebSocket events
  WS_EVENTS: {
    ASSIGNMENT_UPDATED: 'assignment:updated',
    ASSIGNMENT_CREATED: 'assignment:created',
    SYNC_STATUS: 'sync:status',
    SYNC_COMPLETE: 'sync:complete',
    AI_GENERATION_PROGRESS: 'ai:progress',
    AI_GENERATION_COMPLETE: 'ai:complete',
    COLLABORATION_UPDATE: 'collab:update',
    NOTIFICATION: 'notification',
  },

  // Bull Queue Names
  QUEUES: {
    SYNC: 'sync-queue',
    AI_GENERATION: 'ai-generation-queue',
    NOTIFICATION: 'notification-queue',
  },
} as const;
