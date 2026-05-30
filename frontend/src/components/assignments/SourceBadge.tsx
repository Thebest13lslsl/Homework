import React from 'react';
import { AssignmentSource } from '../../types';
import { Mail, HardDrive, Users, PenLine } from 'lucide-react';

interface SourceBadgeProps {
  source: AssignmentSource;
}

const SourceBadge: React.FC<SourceBadgeProps> = ({ source }) => {
  const config: Record<AssignmentSource, { icon: React.ComponentType<any>; bg: string; text: string; label: string }> = {
    gmail: { icon: Mail, bg: 'bg-red-500/10', text: 'text-red-400', label: 'Gmail' },
    drive: { icon: HardDrive, bg: 'bg-blue-500/10', text: 'text-blue-400', label: 'Drive' },
    classroom: { icon: Users, bg: 'bg-green-500/10', text: 'text-green-400', label: 'Classroom' },
    manual: { icon: PenLine, bg: 'bg-slate-500/10', text: 'text-slate-400', label: 'Manual' },
  };

  const cfg = config[source];
  const Icon = cfg.icon;

  return (
    <div className={`flex items-center gap-1 px-2 py-1 rounded ${cfg.bg}`}>
      <Icon className={`w-3 h-3 ${cfg.text}`} />
      <span className={`text-xs font-medium ${cfg.text}`}>{cfg.label}</span>
    </div>
  );
};

export default SourceBadge;
