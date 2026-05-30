import React from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setFilters, clearFilters } from '../../store/slices/assignmentSlice';
import { SUBJECTS, STATUS_OPTIONS, PRIORITY_LEVELS } from '../../utils/constants';
import SearchBar from '../common/SearchBar';
import Button from '../common/Button';
import { X } from 'lucide-react';

const AssignmentFilters: React.FC = () => {
  const dispatch = useAppDispatch();
  const { filters } = useAppSelector((state) => state.assignments);

  const hasActiveFilters = Object.values(filters).some((v) => v);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <SearchBar
        placeholder="Search assignments..."
        value={filters.search}
        onChange={(value) => dispatch(setFilters({ search: value }))}
      />

      <select
        value={filters.subject || ''}
        onChange={(e) => dispatch(setFilters({ subject: e.target.value || null }))}
        className="px-3 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white text-sm focus:outline-none focus:border-blue-500/50"
      >
        <option value="">All Subjects</option>
        {SUBJECTS.map((subject) => (
          <option key={subject} value={subject}>
            {subject}
          </option>
        ))}
      </select>

      <select
        value={filters.status || ''}
        onChange={(e) => dispatch(setFilters({ status: e.target.value as any || null }))}
        className="px-3 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white text-sm focus:outline-none focus:border-blue-500/50"
      >
        <option value="">All Status</option>
        {STATUS_OPTIONS.map((status) => (
          <option key={status.value} value={status.value}>
            {status.label}
          </option>
        ))}
      </select>

      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => dispatch(clearFilters())}
          className="gap-2"
        >
          <X className="w-4 h-4" />
          Clear
        </Button>
      )}
    </div>
  );
};

export default AssignmentFilters;
