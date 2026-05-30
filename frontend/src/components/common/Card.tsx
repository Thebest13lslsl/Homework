import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/helpers';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  hover?: boolean;
  glass?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

const paddingStyles: Record<string, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-4 sm:p-5',
  lg: 'p-6',
};

export const Card: React.FC<CardProps> = ({
  children,
  className,
  header,
  footer,
  hover = false,
  glass = true,
  padding = 'md',
  onClick,
}) => {
  const Wrapper = hover ? motion.div : 'div';
  const motionProps = hover
    ? {
        whileHover: { scale: 1.02, y: -2 },
        transition: { type: 'spring', stiffness: 300, damping: 20 },
      }
    : {};

  return (
    <Wrapper
      className={cn(
        'rounded-xl overflow-hidden',
        glass
          ? 'backdrop-blur-xl bg-slate-900/80 border border-slate-700/50'
          : 'bg-slate-900 border border-slate-800',
        hover && 'cursor-pointer hover:shadow-xl hover:shadow-indigo-500/5 transition-shadow duration-300',
        className
      )}
      onClick={onClick}
      {...motionProps}
    >
      {header && (
        <div className="px-4 sm:px-5 py-3 border-b border-slate-700/50">{header}</div>
      )}
      <div className={paddingStyles[padding]}>{children}</div>
      {footer && (
        <div className="px-4 sm:px-5 py-3 border-t border-slate-700/50">{footer}</div>
      )}
    </Wrapper>
  );
};
