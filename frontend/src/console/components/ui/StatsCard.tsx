import React from 'react';
import { cn } from '@/console/utils/cn';

export interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: string;
  isPositive?: boolean;
  icon: React.ReactNode;
  iconBgColor?: string;
  iconColor?: string;
}

export function StatsCard({
  title,
  value,
  subtitle,
  change,
  isPositive = true,
  icon,
  iconBgColor = 'bg-primary-50',
  iconColor = 'text-primary',
}: StatsCardProps) {
  return (
    <div className="bg-card border border-border rounded-card p-4 sm:p-5 shadow-subtle hover:border-primary/40 transition-all flex items-start justify-between">
      <div className="flex-1">
        <p className="text-xs font-medium text-text-secondary uppercase tracking-wider">{title}</p>
        <h4 className="text-2xl font-bold text-text-primary mt-1 tracking-tight">{value}</h4>
        {(change || subtitle) && (
          <div className="flex items-center gap-2 mt-2">
            {change && (
              <span
                className={cn(
                  'text-xs font-semibold px-1.5 py-0.5 rounded flex items-center',
                  isPositive ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'
                )}
              >
                {isPositive ? '↑' : '↓'} {change}
              </span>
            )}
            {subtitle && <span className="text-xs text-text-secondary">{subtitle}</span>}
          </div>
        )}
      </div>
      <div className={cn('p-2.5 rounded-xl flex items-center justify-center shrink-0 ml-3', iconBgColor, iconColor)}>
        {icon}
      </div>
    </div>
  );
}
