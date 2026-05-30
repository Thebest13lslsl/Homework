import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchAssignmentById } from '../../store/slices/assignmentSlice';
import Card from '../common/Card';
import Button from '../common/Button';
import Badge from '../common/Badge';
import Spinner from '../common/Spinner';
import SourceBadge from './SourceBadge';
import { formatDate, formatDeadlineCountdown } from '../../utils/formatters';
import { ArrowLeft, Edit2, Trash2, Share2, Zap } from 'lucide-react';

const AssignmentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { selectedAssignment, isLoading } = useAppSelector((state) => state.assignments);

  useEffect(() => {
    if (id) {
      dispatch(fetchAssignmentById(id) as any);
    }
  }, [id, dispatch]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spinner />
      </div>
    );
  }

  if (!selectedAssignment) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-400 mb-4">Assignment not found</p>
        <Button variant="primary" onClick={() => navigate('/assignments')}>
          Back to Assignments
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/assignments')}
          className="p-2 hover:bg-slate-700/30 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-400" />
        </button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-white">{selectedAssignment.title}</h1>
          <p className="text-slate-400 mt-1">{selectedAssignment.subject}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm">
            <Edit2 className="w-4 h-4" />
            Edit
          </Button>
          <Button variant="secondary" size="sm">
            <Trash2 className="w-4 h-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card variant="glass">
            <h2 className="text-lg font-semibold text-white mb-3">Description</h2>
            <p className="text-slate-300 leading-relaxed">{selectedAssignment.description}</p>
          </Card>

          {selectedAssignment.feedback && (
            <Card variant="glass">
              <h2 className="text-lg font-semibold text-white mb-3">Feedback</h2>
              <p className="text-slate-300">{selectedAssignment.feedback}</p>
            </Card>
          )}

          {selectedAssignment.aiVersions && selectedAssignment.aiVersions.length > 0 && (
            <Card variant="glass">
              <h2 className="text-lg font-semibold text-white mb-4">AI Versions</h2>
              <div className="space-y-3">
                {selectedAssignment.aiVersions.map((version) => (
                  <div key={version.version} className="p-3 rounded-lg bg-slate-700/30 border border-slate-600/20">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-white">Version {version.version}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          {new Date(version.generatedAt).toLocaleString()}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm">View</Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status & Info */}
          <Card variant="glass">
            <h2 className="text-sm font-semibold text-slate-400 uppercase mb-3">Information</h2>

            <div className="space-y-3">
              <div>
                <p className="text-xs text-slate-500">Status</p>
                <Badge variant={selectedAssignment.status} className="mt-1">
                  {selectedAssignment.status.replace(/_/g, ' ')}
                </Badge>
              </div>

              <div>
                <p className="text-xs text-slate-500">Priority</p>
                <Badge variant={selectedAssignment.priority} className="mt-1">
                  {selectedAssignment.priority}
                </Badge>
              </div>

              <div>
                <p className="text-xs text-slate-500">Source</p>
                <div className="mt-1">
                  <SourceBadge source={selectedAssignment.source} />
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-500">Type</p>
                <p className="text-white font-medium mt-1">{selectedAssignment.type}</p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Deadline</p>
                <p className="text-white font-medium mt-1">
                  {formatDate(selectedAssignment.deadline)}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {formatDeadlineCountdown(selectedAssignment.deadline)}
                </p>
              </div>

              {selectedAssignment.estimatedTime && (
                <div>
                  <p className="text-xs text-slate-500">Estimated Time</p>
                  <p className="text-white font-medium mt-1">{selectedAssignment.estimatedTime} hours</p>
                </div>
              )}

              {selectedAssignment.grade && (
                <div>
                  <p className="text-xs text-slate-500">Grade</p>
                  <p className="text-white font-medium mt-1">
                    {selectedAssignment.grade?.percentage}%
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Quick Actions */}
          <Card variant="glass">
            <div className="space-y-2">
              {selectedAssignment.aiGenerated && (
                <Button variant="secondary" className="w-full justify-start">
                  <Zap className="w-4 h-4" />
                  View AI Solution
                </Button>
              )}
              <Button variant="secondary" className="w-full justify-start">
                <Share2 className="w-4 h-4" />
                Share
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AssignmentDetail;
