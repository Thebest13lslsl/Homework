import React from 'react';
import { useAppSelector } from '../../store/hooks';
import Card from '../common/Card';
import { CheckCircle, AlertCircle, Zap, TrendingUp } from 'lucide-react';

const StatsCards: React.FC = () => {
  const { assignments } = useAppSelector((state) => state.assignments);
  const { data: analytics } = useAppSelector((state) => state.analytics);

  const completed = assignments.filter((a) => a.status === 'submitted' || a.status === 'graded').length;
  const pending = assignments.filter((a) => a.status === 'pending').length;
  const aiGenerated = assignments.filter((a) => a.aiGenerated).length;
  const avgGrade = analytics?.overview.averageGrade || 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Completed */}
      <Card variant="glass">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-400">Completed</p>
            <p className="text-3xl font-bold text-white mt-1">{completed}</p>
            <p className="text-xs text-slate-500 mt-2">
              {assignments.length > 0 ? Math.round((completed / assignments.length) * 100) : 0}% done
            </p>
          </div>
          <div className="p-3 rounded-lg bg-emerald-500/10">
            <CheckCircle className="w-6 h-6 text-emerald-400" />
          </div>
        </div>
      </Card>

      {/* Pending */}
      <Card variant="glass">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-400">Pending</p>
            <p className="text-3xl font-bold text-white mt-1">{pending}</p>
            <p className="text-xs text-slate-500 mt-2">In progress or not started</p>
          </div>
          <div className="p-3 rounded-lg bg-amber-500/10">
            <AlertCircle className="w-6 h-6 text-amber-400" />
          </div>
        </div>
      </Card>

      {/* AI Generated */}
      <Card variant="glass">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-400">AI Solutions</p>
            <p className="text-3xl font-bold text-white mt-1">{aiGenerated}</p>
            <p className="text-xs text-slate-500 mt-2">Homework assisted</p>
          </div>
          <div className="p-3 rounded-lg bg-purple-500/10">
            <Zap className="w-6 h-6 text-purple-400" />
          </div>
        </div>
      </Card>

      {/* Average Grade */}
      <Card variant="glass">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-400">Avg Grade</p>
            <p className="text-3xl font-bold text-white mt-1">{avgGrade.toFixed(1)}%</p>
            <p className="text-xs text-slate-500 mt-2">Current performance</p>
          </div>
          <div className="p-3 rounded-lg bg-blue-500/10">
            <TrendingUp className="w-6 h-6 text-blue-400" />
          </div>
        </div>
      </Card>
    </div>
  );
};

export default StatsCards;
