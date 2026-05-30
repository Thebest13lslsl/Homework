import { PaginationParams, PaginatedResponse } from '../types';
import { APP_CONSTANTS } from '../config/constants';

export function parsePagination(query: Record<string, unknown>): PaginationParams {
  const page = Math.max(1, parseInt(String(query.page || APP_CONSTANTS.DEFAULT_PAGE), 10));
  const limit = Math.min(
    APP_CONSTANTS.MAX_LIMIT,
    Math.max(1, parseInt(String(query.limit || APP_CONSTANTS.DEFAULT_LIMIT), 10))
  );
  const sortBy = typeof query.sortBy === 'string' ? query.sortBy : undefined;
  const sortOrder = query.sortOrder === 'desc' ? 'desc' : 'asc';
  return { page, limit, sortBy, sortOrder };
}

export function buildPaginatedResponse<T>(
  data: T[],
  total: number,
  params: PaginationParams
): PaginatedResponse<T> {
  return {
    data,
    pagination: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages: Math.ceil(total / params.limit),
    },
  };
}

export function hoursUntilDeadline(dueDate: Date): number {
  return Math.max(0, (dueDate.getTime() - Date.now()) / (1000 * 60 * 60));
}

export function calculateLetterGrade(percentage: number): string {
  if (percentage >= 97) return 'A+';
  if (percentage >= 93) return 'A';
  if (percentage >= 90) return 'A-';
  if (percentage >= 87) return 'B+';
  if (percentage >= 83) return 'B';
  if (percentage >= 80) return 'B-';
  if (percentage >= 77) return 'C+';
  if (percentage >= 73) return 'C';
  if (percentage >= 70) return 'C-';
  if (percentage >= 67) return 'D+';
  if (percentage >= 63) return 'D';
  if (percentage >= 60) return 'D-';
  return 'F';
}

export function sanitizeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

export function generateInviteCode(length: number = 8): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function chunkArray<T>(array: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    result.push(array.slice(i, i + size));
  }
  return result;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength - 3) + '...';
}

export function parseGoogleDate(googleDate?: { year: number; month: number; day: number }, googleTime?: { hours: number; minutes: number }): Date | null {
  if (!googleDate) return null;
  const date = new Date(googleDate.year, googleDate.month - 1, googleDate.day);
  if (googleTime) {
    date.setHours(googleTime.hours, googleTime.minutes);
  } else {
    date.setHours(23, 59, 59);
  }
  return date;
}
