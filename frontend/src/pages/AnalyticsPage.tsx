import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchAnalytics } from '../store/slices/analyticsSlice';
import Card from '../components/common/Card';
import Spinner from '../components/common/Spinner';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, BarChart3, AlertCircle } from 'lucide-react';

const AnalyticsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { data: analytics, isLoading } = useAppSelector((state) => state.analytics);

  useEffect(() => {
    dispatch(fetchAnalytics() as any);
  }, [dispatch]);

  if (isLoading || !analytics) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Analytics</h1>
        <p className="text-slate-400">Track your academic progress and performance.</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="glass">
          <p className="text-sm text-slate-400 mb-2">Total Assignments</p>
          <p className="text-3xl font-bold text-white">{analytics.overview.totalAssignments}</p>
        </Card>
        <Card variant="glass">
          <p className="text-sm text-slate-400 mb-2">Completion Rate</p>
          <p className="text-3xl font-bold text-white">{analytics.overview.completionRate.toFixed(0)}%</p>
        </Card>
        <Card variant="glass">
          <p className="text-sm text-slate-400 mb-2">Average Grade</p>
          <p className="text-3xl font-bold text-white">{analytics.overview.averageGrade.toFixed(1)}%</p>
        </Card>
        <Card variant="glass">
          <p className="text-sm text-slate-400 mb-2">Hours Spent</p>
          <p className="text-3xl font-bold text-white">{analytics.overview.hoursSpent.toFixed(1)}h</p>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Grade Trends */}
        <Card variant="glass">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            Grade Trends
          </h2>
          <div className="h-64 -mx-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.gradeTrends}>
                <CartesianGrid stroke="#334155" strokeDasharray="5 5" />
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
                <Legend />
                <Line type="monotone" dataKey="grade" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Subject Breakdown */}
        <Card variant="glass">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-purple-400" />
            Subject Performance
          </h2>
          <div className="h-64 -mx-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.subjectBreakdown}>
                <CartesianGrid stroke="#334155" strokeDasharray="5 5" />
                <XAxis dataKey="subject" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
                <Bar dataKey="averageGrade" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Weaknesses */}
      {analytics.weaknesses.length > 0 && (
        <Card variant="glass">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-400" />
            Areas for Improvement
          </h2>
          <div className="space-y-2">
            {analytics.weaknesses.map((weakness, i) => (
              <div key={i} className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
                <p className="text-white font-medium">{weakness.subject} - {weakness.topic}</p>
                <p className="text-sm text-slate-400 mt-1">{weakness.suggestion}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default AnalyticsPage;
