import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../common/Card';
import Button from '../common/Button';
import { Plus, Sparkles, BookMarked, Users } from 'lucide-react';

const QuickActions: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Card variant="glass">
      <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>

      <div className="space-y-2">
        <Button
          variant="secondary"
          size="sm"
          className="w-full justify-start"
          onClick={() => navigate('/assignments/new')}
        >
          <Plus className="w-4 h-4" />
          New Assignment
        </Button>

        <Button
          variant="secondary"
          size="sm"
          className="w-full justify-start"
          onClick={() => navigate('/ai')}
        >
          <Sparkles className="w-4 h-4" />
          AI Assistant
        </Button>

        <Button
          variant="secondary"
          size="sm"
          className="w-full justify-start"
          onClick={() => navigate('/study')}
        >
          <BookMarked className="w-4 h-4" />
          Study Materials
        </Button>

        <Button
          variant="secondary"
          size="sm"
          className="w-full justify-start"
          onClick={() => navigate('/collaboration')}
        >
          <Users className="w-4 h-4" />
          Study Groups
        </Button>
      </div>
    </Card>
  );
};

export default QuickActions;
