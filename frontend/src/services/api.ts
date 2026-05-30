import apiClient from '../config/api';
import {
  User,
  Assignment,
  AIGenerationRequest,
  AIGenerationResponse,
  QualityScore,
  Submission,
  AnalyticsData,
  GradePrediction,
  StudyMaterial,
  Schedule,
  CalendarEvent,
  StudyGroup,
  SharedResource,
} from '../types';

// Auth
export const login = async (email: string, password: string) => {
  const { data } = await apiClient.post('/auth/login', { email, password });
  return data;
};

export const googleAuth = async (credential: string) => {
  const { data } = await apiClient.post('/auth/google', { credential });
  return data;
};

export const logout = async () => {
  const { data } = await apiClient.post('/auth/logout');
  return data;
};

export const getCurrentUser = async (): Promise<User> => {
  const { data } = await apiClient.get('/auth/me');
  return data;
};

export const updateProfile = async (updates: Partial<User>): Promise<User> => {
  const { data } = await apiClient.put('/auth/profile', updates);
  return data;
};

// Assignments
export const getAssignments = async (): Promise<Assignment[]> => {
  const { data } = await apiClient.get('/assignments');
  return data;
};

export const getAssignmentById = async (id: string): Promise<Assignment> => {
  const { data } = await apiClient.get(`/assignments/${id}`);
  return data;
};

export const createAssignment = async (assignment: Partial<Assignment>): Promise<Assignment> => {
  const { data } = await apiClient.post('/assignments', assignment);
  return data;
};

export const updateAssignment = async (id: string, updates: Partial<Assignment>): Promise<Assignment> => {
  const { data } = await apiClient.put(`/assignments/${id}`, updates);
  return data;
};

export const deleteAssignment = async (id: string): Promise<void> => {
  await apiClient.delete(`/assignments/${id}`);
};

// AI Generation
export const generateAI = async (request: AIGenerationRequest): Promise<AIGenerationResponse> => {
  const { data } = await apiClient.post('/ai/generate', request);
  return data;
};

export const getAIVersions = async (assignmentId: string) => {
  const { data } = await apiClient.get(`/ai/versions/${assignmentId}`);
  return data;
};

export const scoreQuality = async (assignmentId: string, version: number): Promise<QualityScore> => {
  const { data } = await apiClient.get(`/ai/quality/${assignmentId}/${version}`);
  return data;
};

// Submissions
export const submitAssignment = async (
  assignmentId: string,
  platform: string,
  version: number
): Promise<Submission> => {
  const { data } = await apiClient.post('/submissions/submit', {
    assignmentId,
    platform,
    version,
  });
  return data;
};

export const getSubmissionStatus = async (submissionId: string): Promise<Submission> => {
  const { data } = await apiClient.get(`/submissions/${submissionId}`);
  return data;
};

export const getSubmissions = async (): Promise<Submission[]> => {
  const { data } = await apiClient.get('/submissions');
  return data;
};

// Analytics
export const getAnalyticsTrends = async (): Promise<AnalyticsData> => {
  const { data } = await apiClient.get('/analytics/trends');
  return data;
};

export const getAnalyticsPredictions = async (): Promise<GradePrediction[]> => {
  const { data } = await apiClient.get('/analytics/predictions');
  return data;
};

// Sync
export const triggerSync = async (service: string) => {
  const { data } = await apiClient.post('/sync/trigger', { service });
  return data;
};

export const getSyncStatus = async () => {
  const { data } = await apiClient.get('/sync/status');
  return data;
};

// Study
export const generateFlashcards = async (assignmentId: string, subject: string): Promise<StudyMaterial> => {
  const { data } = await apiClient.post('/study/flashcards', { assignmentId, subject });
  return data;
};

export const generateQuiz = async (assignmentId: string, subject: string): Promise<StudyMaterial> => {
  const { data } = await apiClient.post('/study/quiz', { assignmentId, subject });
  return data;
};

export const getStudyGuide = async (subject: string): Promise<StudyMaterial> => {
  const { data } = await apiClient.get(`/study/guide/${subject}`);
  return data;
};

export const getStudyMaterials = async (): Promise<StudyMaterial[]> => {
  const { data } = await apiClient.get('/study/materials');
  return data;
};

// Schedule
export const getScheduleSuggestions = async (): Promise<Schedule[]> => {
  const { data } = await apiClient.get('/schedule/suggestions');
  return data;
};

export const getCalendar = async (month: string): Promise<CalendarEvent[]> => {
  const { data } = await apiClient.get(`/schedule/calendar?month=${month}`);
  return data;
};

export const acceptScheduleSuggestion = async (id: string): Promise<Schedule> => {
  const { data } = await apiClient.post(`/schedule/accept/${id}`);
  return data;
};

// Collaboration
export const getStudyGroups = async (): Promise<StudyGroup[]> => {
  const { data } = await apiClient.get('/collaboration/groups');
  return data;
};

export const createStudyGroup = async (group: Partial<StudyGroup>): Promise<StudyGroup> => {
  const { data } = await apiClient.post('/collaboration/groups', group);
  return data;
};

export const getGroupResources = async (groupId: string): Promise<SharedResource[]> => {
  const { data } = await apiClient.get(`/collaboration/groups/${groupId}/resources`);
  return data;
};

export const shareResource = async (groupId: string, resource: Partial<SharedResource>): Promise<SharedResource> => {
  const { data } = await apiClient.post(`/collaboration/groups/${groupId}/resources`, resource);
  return data;
};

export const getGroupMessages = async (groupId: string) => {
  const { data } = await apiClient.get(`/collaboration/groups/${groupId}/messages`);
  return data;
};

export const sendGroupMessage = async (groupId: string, content: string) => {
  const { data } = await apiClient.post(`/collaboration/groups/${groupId}/messages`, { content });
  return data;
};

// Integration Settings
export const connectService = async (service: string) => {
  const { data } = await apiClient.post(`/integrations/connect/${service}`);
  return data;
};

export const disconnectService = async (service: string) => {
  const { data } = await apiClient.post(`/integrations/disconnect/${service}`);
  return data;
};

export const getIntegrationStatus = async () => {
  const { data } = await apiClient.get('/integrations/status');
  return data;
};
