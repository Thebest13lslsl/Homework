import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Assignment } from '../../types';
import Card from '../common/Card';
import Badge from '../common/Badge';
import SourceBadge from './SourceBadge';
import { formatDate, formatDeadlineCountdown } from '../../utils/formatters';
import { getDeadlineStatus, getDeadlineColor } from '../../utils/helpers';
import { ChevronRight, Zap } from 'lucide-react';

interface AssignmentCardProps {
  assignment: Assignment;
}

const AssignmentCard: React.FC<AssignmentCardProps> = ({ assignment }) => {
  const navigate = useNavigate();
  const deadlineStatus = getDeadlineStatus(assignment.deadline);

  return (
    <Card
      variant="glass"
      className="group cursor-pointer hover:border-blue-500/30 transition-all"
      onClick={() => navigate(`/assignments/${assignment.id}`)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-white group-hover:text-blue-400 transition-colors">
            {assignment.title}
          </h3>
          <p className="text-xs text-slate-400 mt-1">{assignment.subject}</p>
        </div>
        {assignment.aiGenerated && (
          <div className="ml-2 p-1.5 rounded-lg bg-purple-500/10">
            <Zap className="w-4 h-4 text-purple-400" />
          </div>
        )}
      </div>

      <p className="text-sm text-slate-400 mb-3 line-clamp-2">{assignment.description}</p>

      <div className="flex items-center justify-between mb-3">
        <Badge variant={assignment.status}>{assignment.status.replace(/_/g, ' ')}</Badge>
        <SourceBadge source={assignment.source} />
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-slate-700/50">
        <div>
          <p className={`text-xs font-medium ${getDeadlineColor(assignment.deadline)}`}>
            {formatDeadlineCountdown(assignment.deadline)}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">{formatDate(assignment.deadline)}</p>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-blue-400 transition-colors" />
      </div>
    </Card>
  );
};

export default AssignmentCard;
