import React from 'react';
import { Assignment } from '../../types';
import Card from '../common/Card';
import Badge from '../common/Badge';
import { Flag, CheckCircle2 } from 'lucide-react';

interface PriorityListProps {
  assignments: Assignment[];
}

const PriorityList: React.FC<PriorityListProps> = ({ assignments }) => {
  const priorities = assignments
    .filter((a) => a.status !== 'submitted' && a.status !== 'graded')
    .sort((a, b) => {
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
      return (priorityOrder[a.priority] || 3) - (priorityOrder[b.priority] || 3);
    })
    .slice(0, 8);

  return (
    <Card variant="glass">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <Flag className="w-5 h-5 text-orange-400" />
          Priority Tasks
        </h2>
      </div>

      {priorities.length === 0 ? (
        <div className="flex items-center justify-center py-8 text-slate-400">
          <CheckCircle2 className="w-6 h-6 mr-2" />
          <span>All caught up!</span>
        </div>
      ) : (
        <div className="space-y-2">
          {priorities.map((assignment, index) => (
            <div
              key={assignment.id}
              className="flex items-center justify-between p-3 rounded-lg bg-slate-700/20 border border-slate-600/20 hover:bg-slate-700/40 transition-colors group cursor-pointer"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <span className="text-xs font-semibold text-slate-500 w-6 text-center">{index + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate text-sm">{assignment.title}</p>
                  <p className="text-xs text-slate-400">{assignment.subject}</p>
                </div>
              </div>
              <Badge variant={assignment.priority}>{assignment.priority}</Badge>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default PriorityList;
