import React from 'react';
import { Badge } from '../ui/badge';

export interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const norm = status?.toLowerCase().trim();

  let variant: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline' = 'default';
  let label = status?.replace(/_/g, ' ') || 'Unknown';

  switch (norm) {
    // Success / Completed
    case 'active':
    case 'enrolled':
    case 'converted':
    case 'paid':
    case 'present':
    case 'verified':
    case 'selected':
    case 'issued':
    case 'passed':
      variant = 'success';
      break;

    // Warnings / Pending / In-progress
    case 'partially_paid':
    case 'interested':
    case 'follow_up':
    case 'under_review':
    case 'interview_scheduled':
    case 'pending_verification':
    case 'late':
    case 'ongoing':
    case 'submitted':
      variant = 'warning';
      break;

    // Info / New / Neutral
    case 'new':
    case 'contacted':
    case 'applied':
    case 'upcoming':
    case 'shortlisted':
    case 'open':
      variant = 'info';
      break;

    // Danger / Rejected / Overdue / Absent
    case 'absent':
    case 'overdue':
    case 'rejected':
    case 'not_interested':
    case 'suspended':
    case 'failed':
    case 'dropped':
      variant = 'danger';
      break;

    default:
      variant = 'default';
      break;
  }

  return (
    <Badge variant={variant} className={className}>
      <span className="capitalize">{label}</span>
    </Badge>
  );
};
