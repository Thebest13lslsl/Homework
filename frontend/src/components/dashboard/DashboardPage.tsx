import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchAssignments } from '../../store/slices/assignmentSlice';
import { fetchAnalytics } from '../../store/slices/analyticsSlice';
import StatsCards from './StatsCards';
import UpcomingDeadlines from './UpcomingDeadlines';
import PriorityList from './PriorityList';
import ProgressOverview from './ProgressOverview';
import QuickActions from './QuickActions';
import PredictiveAlerts from './PredictiveAlerts';
import Spinner from '../common/Spinner';

const DashboardPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { assignments, isLoading: assignmentsLoading } = useAppSelector((state) => state.assignments);
  const { data: analytics, isLoading: analyticsLoading } = useAppSelector((state) => state.analytics);

  useEffect(() => {
    dispatch(fetchAssignments() as any);
    dispatch(fetchAnalytics() as any);
  }, [dispatch]);

  const isLoading = assignmentsLoading || analyticsLoading;

  if (isLoading && !assignments.length) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-slate-400">Welcome back! Here's your homework overview.</p>
      </div>

      {/* Stats Cards */}
      <StatsCards />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Upcoming Deadlines */}
          <UpcomingDeadlines assignments={assignments} />

          {/* Priority List */}
          <PriorityList assignments={assignments} />
        </div>

        <div className="space-y-6">
          {/* Progress Overview */}
          <ProgressOverview />

          {/* Quick Actions */}
          <QuickActions />

          {/* Predictive Alerts */}
          {analytics?.weaknesses && <PredictiveAlerts weaknesses={analytics.weaknesses} />}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
