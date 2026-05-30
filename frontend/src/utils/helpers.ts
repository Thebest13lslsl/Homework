import { AssignmentPriority, AssignmentStatus } from '../types';

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function getPriorityColor(priority: AssignmentPriority): {
  bg: string;
  text: string;
  border: string;
  dot: string;
} {
  const map: Record<AssignmentPriority, { bg: string; text: string; border: string; dot: string }> = {
    critical: {
      bg: 'bg-red-500/10',
      text: 'text-red-400',
      border: 'border-red-500/30',
      dot: 'bg-red-500',
    },
    high: {
      bg: 'bg-orange-500/10',
      text: 'text-orange-400',
      border: 'border-orange-500/30',
      dot: 'bg-orange-500',
    },
    medium: {
      bg: 'bg-yellow-500/10',
      text: 'text-yellow-400',
      border: 'border-yellow-500/30',
      dot: 'bg-yellow-500',
    },
    low: {
      bg: 'bg-green-500/10',
      text: 'text-green-400',
      border: 'border-green-500/30',
      dot: 'bg-green-500',
    },
  };
  return map[priority];
}

export function getStatusColor(status: AssignmentStatus): {
  bg: string;
  text: string;
} {
  const map: Record<AssignmentStatus, { bg: string; text: string }> = {
    pending: { bg: 'bg-slate-500/10', text: 'text-slate-400' },
    in_progress: { bg: 'bg-blue-500/10', text: 'text-blue-400' },
    ai_generated: { bg: 'bg-violet-500/10', text: 'text-violet-400' },
    reviewing: { bg: 'bg-amber-500/10', text: 'text-amber-400' },
    submitted: { bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
    graded: { bg: 'bg-green-500/10', text: 'text-green-400' },
    overdue: { bg: 'bg-red-500/10', text: 'text-red-400' },
  };
  return map[status];
}

export function getDeadlineStatus(deadline: string): 'overdue' | 'urgent' | 'upcoming' | 'safe' {
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const diffMs = deadlineDate.getTime() - now.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffMs < 0) return 'overdue';
  if (diffHours < 24) return 'urgent';
  if (diffHours < 72) return 'upcoming';
  return 'safe';
}

export function getDeadlineColor(deadline: string): string {
  const status = getDeadlineStatus(deadline);
  const map: Record<string, string> = {
    overdue: 'text-red-400',
    urgent: 'text-orange-400',
    upcoming: 'text-yellow-400',
    safe: 'text-slate-400',
  };
  return map[status];
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '...';
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function debounce<T extends (...args: any[]) => void>(fn: T, delay: number): T {
  let timer: NodeJS.Timeout;
  return ((...args: any[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  }) as T;
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function statusLabel(status: string): string {
  return status
    .split('_')
    .map((word) => capitalize(word))
    .join(' ');
}

export function sortByDeadline<T extends { deadline: string }>(items: T[], order: 'asc' | 'desc' = 'asc'): T[] {
  return [...items].sort((a, b) => {
    const diff = new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    return order === 'asc' ? diff : -diff;
  });
}

export function groupBy<T>(items: T[], key: keyof T): Record<string, T[]> {
  return items.reduce((acc, item) => {
    const group = String(item[key]);
    if (!acc[group]) acc[group] = [];
    acc[group].push(item);
    return acc;
  }, {} as Record<string, T[]>);
}
