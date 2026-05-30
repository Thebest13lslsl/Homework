import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Sparkles, BarChart3, Settings } from 'lucide-react';
import { cn } from '../../utils/helpers';

const navItems = [
  { path: '/', label: 'Home', icon: LayoutDashboard },
  { path: '/assignments', label: 'Tasks', icon: BookOpen },
  { path: '/ai-generator', label: 'AI', icon: Sparkles },
  { path: '/analytics', label: 'Stats', icon: BarChart3 },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export const MobileNav: React.FC = () => {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-slate-950/95 backdrop-blur-xl border-t border-slate-700/50">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = item.path === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(item.path);
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className="flex flex-col items-center gap-1 py-1 px-3"
            >
              <div
                className={cn(
                  'p-1.5 rounded-lg transition-all duration-200',
                  isActive && 'bg-indigo-500/10'
                )}
              >
                <Icon
                  className={cn(
                    'w-5 h-5 transition-colors',
                    isActive ? 'text-indigo-400' : 'text-slate-500'
                  )}
                />
              </div>
              <span
                className={cn(
                  'text-[10px] font-medium',
                  isActive ? 'text-indigo-400' : 'text-slate-500'
                )}
              >
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
