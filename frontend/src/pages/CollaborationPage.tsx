import React, { useState } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { Users, Plus, MessageCircle, Share2 } from 'lucide-react';

const CollaborationPage: React.FC = () => {
  const [groups, setGroups] = useState<any[]>([]);
  const [showNewGroup, setShowNewGroup] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Study Groups</h1>
          <p className="text-slate-400">Collaborate with classmates.</p>
        </div>
        <Button variant="primary" onClick={() => setShowNewGroup(true)}>
          <Plus className="w-4 h-4" />
          Create Group
        </Button>
      </div>

      {/* Create Group Form */}
      {showNewGroup && (
        <Card variant="glass">
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-white">Create Study Group</h2>
            <input
              type="text"
              placeholder="Group name"
              className="w-full px-3 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
            />
            <textarea
              placeholder="Group description"
              rows={3}
              className="w-full px-3 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
            />
            <div className="flex gap-2">
              <Button variant="primary" onClick={() => setShowNewGroup(false)}>Create</Button>
              <Button variant="secondary" onClick={() => setShowNewGroup(false)}>Cancel</Button>
            </div>
          </div>
        </Card>
      )}

      {/* Groups List */}
      {groups.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 mb-4">No study groups yet</p>
          <Button variant="primary" onClick={() => setShowNewGroup(true)}>
            Create Your First Group
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((group) => (
            <Card key={group.id} variant="glass">
              <h3 className="font-semibold text-white mb-2">{group.name}</h3>
              <p className="text-sm text-slate-400 mb-4">{group.description}</p>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" className="flex-1">
                  <MessageCircle className="w-4 h-4" />
                  Chat
                </Button>
                <Button variant="secondary" size="sm" className="flex-1">
                  <Share2 className="w-4 h-4" />
                  Share
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default CollaborationPage;
