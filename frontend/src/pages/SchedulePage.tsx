import React, { useEffect, useState } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { Calendar, Clock, AlertCircle } from 'lucide-react';
import { useAppSelector } from '../store/hooks';

const SchedulePage: React.FC = () => {
  const { assignments } = useAppSelector((state) => state.assignments);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const todayAssignments = assignments.filter((a) => {
    const deadline = new Date(a.deadline).toISOString().split('T')[0];
    return deadline === selectedDate && a.status !== 'submitted' && a.status !== 'graded';
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Schedule</h1>
        <p className="text-slate-400">Plan your study time and manage deadlines.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar & View */}
        <Card variant="glass">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-400" />
            Calendar
          </h2>

          <div className="space-y-4">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white focus:outline-none focus:border-blue-500/50"
            />

            <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <p className="text-sm font-medium text-blue-400">
                {todayAssignments.length} assignment{todayAssignments.length !== 1 ? 's' : ''}
              </p>
              <p className="text-xs text-blue-300/80 mt-1">due on this date</p>
            </div>
          </div>
        </Card>

        {/* Assignments for Selected Date */}
        <Card variant="glass" className="lg:col-span-2">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-purple-400" />
            Tasks for {new Date(selectedDate).toLocaleDateString()}
          </h2>

          {todayAssignments.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <p>No assignments due on this date</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayAssignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className="p-3 rounded-lg bg-slate-700/20 border border-slate-600/20 hover:bg-slate-700/40 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-white">{assignment.title}</p>
                      <p className="text-xs text-slate-400 mt-1">{assignment.subject}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      assignment.priority === 'critical' || assignment.priority === 'high'
                        ? 'bg-red-500/20 text-red-400'
                        : 'bg-blue-500/20 text-blue-400'
                    }`}>
                      {assignment.priority}
                    </span>
                  </div>
                  {assignment.estimatedTime && (
                    <p className="text-xs text-slate-400 mt-2">
                      Estimated time: {assignment.estimatedTime} hours
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Workload Analysis */}
      <Card variant="glass">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-amber-400" />
          Workload Analysis
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <p className="text-sm text-amber-400 font-medium">Total Hours This Week</p>
            <p className="text-2xl font-bold text-white mt-2">
              {assignments
                .filter((a) => {
                  const deadline = new Date(a.deadline);
                  const today = new Date();
                  const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
                  return deadline >= weekStart && a.status !== 'submitted' && a.status !== 'graded';
                })
                .reduce((sum, a) => sum + (a.estimatedTime || 0), 0)
                .toFixed(1)}h
            </p>
          </div>

          <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <p className="text-sm text-blue-400 font-medium">Overdue Assignments</p>
            <p className="text-2xl font-bold text-white mt-2">
              {assignments.filter((a) => new Date(a.deadline) < new Date() && a.status !== 'submitted' && a.status !== 'graded').length}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
            <p className="text-sm text-emerald-400 font-medium">Recommended Daily Hours</p>
            <p className="text-2xl font-bold text-white mt-2">
              {(assignments
                .filter((a) => a.status !== 'submitted' && a.status !== 'graded')
                .reduce((sum, a) => sum + (a.estimatedTime || 0), 0) / 7).toFixed(1)}h
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SchedulePage;
