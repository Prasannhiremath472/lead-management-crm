import React from 'react';
import { Card } from '../ui/card';
import { cn } from '../../lib/utils';

export interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon?: React.ReactNode;
  iconBgColor?: string;
  className?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  subtitle,
  change,
  trend = 'neutral',
  icon,
  iconBgColor = 'bg-primary-subtle text-primary',
  className,
}) => {
  return (
    <Card className={cn('p-5 hover:border-slate-300 transition-all', className)}>
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-text-secondary">{title}</p>
          <div className="text-2xl font-bold tracking-tight text-text-primary">{value}</div>
          {change && (
            <div className="flex items-center space-x-1.5 pt-1 text-xs">
              <span
                className={cn(
                  'font-medium',
                  trend === 'up' && 'text-success',
                  trend === 'down' && 'text-danger',
                  trend === 'neutral' && 'text-text-secondary'
                )}
              >
                {trend === 'up' && '↑ '}
                {trend === 'down' && '↓ '}
                {change}
              </span>
              {subtitle && <span className="text-slate-400">vs last month</span>}
            </div>
          )}
          {subtitle && !change && <p className="text-xs text-text-secondary pt-0.5">{subtitle}</p>}
        </div>

        {icon && (
          <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', iconBgColor)}>
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
};
