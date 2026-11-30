export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString?: string): string {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString?: string): string {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return dateString;
  }
}

export function getStatusBadgeVariant(status: string): {
  bg: string;
  text: string;
  border: string;
} {
  const normalized = status.toLowerCase().replace(/_/g, ' ');
  switch (normalized) {
    case 'active':
    case 'paid':
    case 'approved':
    case 'enrolled':
    case 'present':
    case 'converted':
    case 'selected':
    case 'passed':
    case 'issued':
    case 'open':
      return {
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
      };
    case 'partially paid':
    case 'contacted':
    case 'follow up':
    case 'under review':
    case 'shortlisted':
    case 'interview scheduled':
    case 'ongoing':
    case 'late':
      return {
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        border: 'border-amber-200',
      };
    case 'overdue':
    case 'absent':
    case 'rejected':
    case 'suspended':
    case 'dropped':
    case 'failed':
    case 'not interested':
      return {
        bg: 'bg-rose-50',
        text: 'text-rose-700',
        border: 'border-rose-200',
      };
    case 'pending':
    case 'new':
    case 'applied':
    case 'upcoming':
    case 'submitted':
    default:
      return {
        bg: 'bg-blue-50',
        text: 'text-blue-700',
        border: 'border-blue-200',
      };
  }
}
