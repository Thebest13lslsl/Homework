import React from 'react';
import { WeaknessArea } from '../../types';
import Card from '../common/Card';
import { TrendingDown, AlertTriangle } from 'lucide-react';

interface PredictiveAlertsProps {
  weaknesses: WeaknessArea[];
}

const PredictiveAlerts: React.FC<PredictiveAlertsProps> = ({ weaknesses }) => {
  if (weaknesses.length === 0) {
    return null;
  }

  return (
    <Card variant="glass">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-400" />
          Areas to Focus
        </h2>
      </div>

      <div className="space-y-3">
        {weaknesses.slice(0, 3).map((weakness, index) => (
          <div key={index} className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-white">{weakness.subject}</p>
                <p className="text-xs text-slate-400 mt-1">{weakness.topic}</p>
              </div>
              <span className="text-xs font-semibold text-amber-400 flex items-center gap-1">
                <TrendingDown className="w-3 h-3" />
                {weakness.score}%
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-2">{weakness.suggestion}</p>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default PredictiveAlerts;
