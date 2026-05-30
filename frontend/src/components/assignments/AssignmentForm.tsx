import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Assignment } from '../../types';
import Card from '../common/Card';
import Button from '../common/Button';
import { SUBJECTS, ASSIGNMENT_TYPES, PRIORITY_LEVELS } from '../../utils/constants';
import { ArrowLeft } from 'lucide-react';

interface AssignmentFormProps {
  assignment?: Assignment;
  onSubmit?: (data: Partial<Assignment>) => Promise<void>;
}

const AssignmentForm: React.FC<AssignmentFormProps> = ({ assignment, onSubmit }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<Partial<Assignment>>(
    assignment || {
      title: '',
      description: '',
      subject: '',
      type: 'essay',
      priority: 'medium',
      deadline: '',
      estimatedTime: 0,
    }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmit) {
      await onSubmit(formData);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/assignments')} className="p-2 hover:bg-slate-700/30 rounded-lg">
          <ArrowLeft className="w-5 h-5 text-slate-400" />
        </button>
        <h1 className="text-3xl font-bold text-white">
          {assignment ? 'Edit Assignment' : 'New Assignment'}
        </h1>
      </div>

      {/* Form */}
      <Card variant="glass">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Title</label>
              <input
                type="text"
                required
                value={formData.title || ''}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white focus:outline-none focus:border-blue-500/50"
                placeholder="Assignment title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">Subject</label>
              <select
                required
                value={formData.subject || ''}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white focus:outline-none focus:border-blue-500/50"
              >
                <option value="">Select a subject</option>
                {SUBJECTS.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">Type</label>
              <select
                value={formData.type || 'essay'}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                className="w-full px-3 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white focus:outline-none focus:border-blue-500/50"
              >
                {ASSIGNMENT_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">Priority</label>
              <select
                value={formData.priority || 'medium'}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                className="w-full px-3 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white focus:outline-none focus:border-blue-500/50"
              >
                {PRIORITY_LEVELS.map((level) => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">Deadline</label>
              <input
                type="datetime-local"
                required
                value={formData.deadline || ''}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white focus:outline-none focus:border-blue-500/50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">Estimated Hours</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={formData.estimatedTime || 0}
                onChange={(e) => setFormData({ ...formData, estimatedTime: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white focus:outline-none focus:border-blue-500/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">Description</label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={5}
              className="w-full px-3 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white focus:outline-none focus:border-blue-500/50"
              placeholder="Assignment details..."
            />
          </div>

          <div className="flex gap-3">
            <Button variant="primary" type="submit">
              {assignment ? 'Update' : 'Create'} Assignment
            </Button>
            <Button variant="secondary" type="button" onClick={() => navigate('/assignments')}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AssignmentForm;
