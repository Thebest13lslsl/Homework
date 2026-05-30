import React from 'react';
import { Assignment } from '../../types';
import Card from '../common/Card';
import Badge from '../common/Badge';
import { formatDeadlineCountdown } from '../../utils/formatters';
import { getDeadlineStatus, getDeadlineColor } from '../../utils/helpers';
import { Clock, AlertCircle } from 'lucide-react';

interface UpcomingDeadlinesProps {
  assignments: Assignment[];
}

const UpcomingDeadlines: React.FC<UpcomingDeadlinesProps> = ({ assignments }) => {
  const upcoming = assignments
    .filter((a) => a.status !== 'submitted' && a.status !== 'graded')
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 5);

  return (
    <Card variant="glass">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <Clock className="w-5 h-5 text-blue-400" />
          Upcoming Deadlines
        </h2>
      </div>

      {upcoming.length === 0 ? (
        <p className="text-slate-400 text-sm">No upcoming assignments</p>
      ) : (
        <div className="space-y-3">
          {upcoming.map((assignment) => {
            const status = getDeadlineStatus(assignment.deadline);
            const isUrgent = status === 'urgent' || status === 'overdue';

            return (
              <div
                key={assignment.id}
                className={`p-3 rounded-lg border ${
                  isUrgent
                    ? 'bg-red-500/5 border-red-500/20'
                    : 'bg-slate-700/20 border-slate-600/20'
                } hover:bg-slate-700/30 transition-colors`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate">{assignment.title}</p>
                    <p className="text-xs text-slate-400 mt-1">{assignment.subject}</p>
                  </div>
                  {isUrgent && <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />}
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className={`text-xs font-medium ${getDeadlineColor(assignment.deadline)}`}>
                    {formatDeadlineCountdown(assignment.deadline)}
                  </span>
                  <Badge variant={assignment.priority}>{assignment.priority}</Badge>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};

export default UpcomingDeadlines;
