import React from 'react';
import { cn } from '@/console/utils/cn';
import { getStatusBadgeVariant } from '@/console/utils/formatters';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status?: string;
  variant?: 'default' | 'outline' | 'pill';
}

export function Badge({ className, children, status, variant = 'default', ...props }: BadgeProps) {
  if (status) {
    const s = getStatusBadgeVariant(status);
    return (
      <span
        className={cn(
          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize',
          s.bg,
          s.text,
          s.border,
          className
        )}
        {...props}
      >
        <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-70" />
        {children || status.replace(/_/g, ' ')}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200',
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
