import React from 'react';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const statusUpper = (status || 'NEW').toUpperCase();

  let styles = 'bg-slate-100 text-slate-700 border-slate-200';

  if (statusUpper === 'NEW' || statusUpper === 'OPEN') {
    styles = 'bg-blue-50 text-blue-600 border-blue-200';
  } else if (statusUpper === 'INVESTIGATING' || statusUpper === 'IN_PROGRESS') {
    styles = 'bg-purple-50 text-purple-600 border-purple-200';
  } else if (statusUpper === 'CONTAINED' || statusUpper === 'MITIGATED') {
    styles = 'bg-yellow-50 text-yellow-600 border-yellow-200';
  } else if (statusUpper === 'RESOLVED' || statusUpper === 'CLOSED') {
    styles = 'bg-green-50 text-green-600 border-green-200';
  }

  return (
    <span
      className={`inline-flex items-center justify-center font-medium rounded-full border px-2.5 py-0.5 text-xs ${styles} ${className}`}
    >
      {statusUpper}
    </span>
  );
};
