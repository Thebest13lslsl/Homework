import React, { useState } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { Sparkles, AlertCircle } from 'lucide-react';

const AIGeneratorPage: React.FC = () => {
  const [mode, setMode] = useState<'tutor' | 'draft' | 'full_solution'>('tutor');
  const [subject, setSubject] = useState('essay');
  const [isGenerating, setIsGenerating] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">AI Homework Assistant</h1>
        <p className="text-slate-400">Get help with your assignments using AI.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mode Selection */}
        <Card variant="glass">
          <h2 className="text-lg font-semibold text-white mb-4">Choose Mode</h2>
          <div className="space-y-3">
            {[
              { value: 'tutor', label: 'Tutor Mode', desc: 'Get guidance without answers' },
              { value: 'draft', label: 'Draft Mode', desc: 'Get a starting draft' },
              { value: 'full_solution', label: 'Full Solution', desc: 'Complete solution' },
            ].map((m) => (
              <button
                key={m.value}
                onClick={() => setMode(m.value as any)}
                className={`w-full p-3 rounded-lg text-left border transition-colors ${
                  mode === m.value
                    ? 'bg-blue-500/20 border-blue-500/50'
                    : 'bg-slate-700/20 border-slate-600/30 hover:bg-slate-700/40'
                }`}
              >
                <p className="font-medium text-white">{m.label}</p>
                <p className="text-xs text-slate-400 mt-1">{m.desc}</p>
              </button>
            ))}
          </div>
        </Card>

        {/* Subject Selection & Generation */}
        <Card variant="glass" className="lg:col-span-2">
          <h2 className="text-lg font-semibold text-white mb-4">Generate Content</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white focus:outline-none focus:border-blue-500/50"
              >
                <option value="essay">Essay</option>
                <option value="math">Math Problem</option>
                <option value="science">Science Report</option>
                <option value="code">Code</option>
                <option value="research">Research Paper</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">Your Prompt</label>
              <textarea
                placeholder="Describe what you need help with..."
                rows={6}
                className="w-full px-3 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
              />
            </div>

            {mode !== 'tutor' && (
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 flex gap-3">
                <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-amber-400">Academic Integrity</p>
                  <p className="text-xs text-amber-300/80 mt-1">
                    Ensure you understand and properly attribute any AI-generated content.
                  </p>
                </div>
              </div>
            )}

            <Button
              variant="primary"
              className="w-full"
              onClick={() => setIsGenerating(true)}
              loading={isGenerating}
            >
              <Sparkles className="w-4 h-4" />
              Generate Content
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AIGeneratorPage;
