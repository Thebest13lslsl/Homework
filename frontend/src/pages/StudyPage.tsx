import React, { useState } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { BookMarked, Plus, Zap, BarChart3 } from 'lucide-react';

const StudyPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'flashcards' | 'quizzes' | 'guides'>('flashcards');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Study Materials</h1>
        <p className="text-slate-400">Create and manage study resources.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'flashcards', label: 'Flashcards', icon: BookMarked },
          { id: 'quizzes', label: 'Quizzes', icon: BarChart3 },
          { id: 'guides', label: 'Study Guides', icon: Zap },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-500/20 border-blue-500/50 text-blue-400'
                  : 'border-slate-600/50 text-slate-400 hover:bg-slate-700/30'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content based on tab */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {activeTab === 'flashcards' && (
          <>
            <Card variant="glass">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-white">Sample Flashcards</h3>
                <Button variant="ghost" size="sm">View</Button>
              </div>
              <p className="text-sm text-slate-400">10 cards • Biology</p>
            </Card>
            <Card variant="glass">
              <div className="flex items-center justify-center h-40">
                <Button variant="secondary" className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Create New
                </Button>
              </div>
            </Card>
          </>
        )}

        {activeTab === 'quizzes' && (
          <>
            <Card variant="glass">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-white">Sample Quiz</h3>
                <Button variant="ghost" size="sm">Start</Button>
              </div>
              <p className="text-sm text-slate-400">5 questions • Physics</p>
            </Card>
            <Card variant="glass">
              <div className="flex items-center justify-center h-40">
                <Button variant="secondary" className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Create Quiz
                </Button>
              </div>
            </Card>
          </>
        )}

        {activeTab === 'guides' && (
          <>
            <Card variant="glass">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-white">Chemistry Guide</h3>
                <Button variant="ghost" size="sm">Read</Button>
              </div>
              <p className="text-sm text-slate-400">Comprehensive study guide</p>
            </Card>
            <Card variant="glass">
              <div className="flex items-center justify-center h-40">
                <Button variant="secondary" className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Create Guide
                </Button>
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};

export default StudyPage;
