import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { setViewMode } from '../../store/slices/assignmentSlice';
import AssignmentFilters from './AssignmentFilters';
import AssignmentCard from './AssignmentCard';
import Button from '../common/Button';
import EmptyState from '../common/EmptyState';
import { Grid3x3, List, Plus } from 'lucide-react';

const AssignmentsPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { assignments, filters, sortBy, sortOrder, viewMode, isLoading } = useAppSelector(
    (state) => state.assignments
  );

  const filteredAssignments = assignments.filter((a) => {
    if (filters.subject && a.subject !== filters.subject) return false;
    if (filters.status && a.status !== filters.status) return false;
    if (filters.priority && !filters.priority.includes(a.priority)) return false;
    if (filters.source && a.source !== filters.source) return false;
    if (filters.search && !a.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const sortedAssignments = [...filteredAssignments].sort((a, b) => {
    let aValue: any = a[sortBy as keyof typeof a];
    let bValue: any = b[sortBy as keyof typeof b];

    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = (bValue as string).toLowerCase();
    }

    const comparison = aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Assignments</h1>
          <p className="text-slate-400">Manage and track all your assignments.</p>
        </div>
        <Button variant="primary" onClick={() => navigate('/assignments/new')}>
          <Plus className="w-4 h-4" />
          New Assignment
        </Button>
      </div>

      {/* Filters and View Options */}
      <div className="flex items-center justify-between">
        <AssignmentFilters />
        <div className="flex gap-2">
          <button
            onClick={() => dispatch(setViewMode('grid'))}
            className={`p-2 rounded-lg border transition-colors ${
              viewMode === 'grid'
                ? 'bg-blue-500/20 border-blue-500/50 text-blue-400'
                : 'border-slate-600/50 text-slate-400 hover:bg-slate-700/30'
            }`}
            title="Grid view"
          >
            <Grid3x3 className="w-5 h-5" />
          </button>
          <button
            onClick={() => dispatch(setViewMode('list'))}
            className={`p-2 rounded-lg border transition-colors ${
              viewMode === 'list'
                ? 'bg-blue-500/20 border-blue-500/50 text-blue-400'
                : 'border-slate-600/50 text-slate-400 hover:bg-slate-700/30'
            }`}
            title="List view"
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Assignments */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
        </div>
      ) : sortedAssignments.length === 0 ? (
        <EmptyState
          title="No assignments found"
          description="Try adjusting your filters or create a new assignment."
          action={
            <Button variant="primary" onClick={() => navigate('/assignments/new')}>
              <Plus className="w-4 h-4" />
              Create Assignment
            </Button>
          }
        />
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
              : 'space-y-3'
          }
        >
          {sortedAssignments.map((assignment) => (
            <AssignmentCard key={assignment.id} assignment={assignment} />
          ))}
        </div>
      )}
    </div>
  );
};

export default AssignmentsPage;
