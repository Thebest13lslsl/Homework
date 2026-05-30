import React from 'react';
import { useAppSelector } from '../../store/hooks';
import Card from '../common/Card';
import ProgressBar from '../common/ProgressBar';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { BarChart3 } from 'lucide-react';

const ProgressOverview: React.FC = () => {
  const { assignments } = useAppSelector((state) => state.assignments);

  const total = assignments.length;
  const completed = assignments.filter((a) => a.status === 'submitted' || a.status === 'graded').length;
  const inProgress = assignments.filter((a) => a.status === 'in_progress').length;
  const pending = assignments.filter((a) => a.status === 'pending').length;

  const data = [
    { name: 'Completed', value: completed, fill: '#10b981' },
    { name: 'In Progress', value: inProgress, fill: '#3b82f6' },
    { name: 'Pending', value: pending, fill: '#f59e0b' },
  ];

  const completionRate = total > 0 ? (completed / total) * 100 : 0;

  return (
    <Card variant="glass">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-emerald-400" />
          Progress
        </h2>
      </div>

      <div className="space-y-4">
        {/* Progress Bar */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400">Overall Completion</span>
            <span className="text-sm font-semibold text-white">{Math.round(completionRate)}%</span>
          </div>
          <ProgressBar value={completionRate} size="sm" />
        </div>

        {/* Chart */}
        {total > 0 && (
          <div className="h-40 -mx-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={60}
                  dataKey="value"
                  animationDuration={500}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: '1px solid #475569',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2 rounded-lg bg-emerald-500/10">
            <p className="text-lg font-bold text-emerald-400">{completed}</p>
            <p className="text-xs text-slate-400">Completed</p>
          </div>
          <div className="p-2 rounded-lg bg-blue-500/10">
            <p className="text-lg font-bold text-blue-400">{inProgress}</p>
            <p className="text-xs text-slate-400">In Progress</p>
          </div>
          <div className="p-2 rounded-lg bg-amber-500/10">
            <p className="text-lg font-bold text-amber-400">{pending}</p>
            <p className="text-xs text-slate-400">Pending</p>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ProgressOverview;
