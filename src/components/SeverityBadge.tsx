import React from 'react';
import { Severity } from '../types/soc';

interface SeverityBadgeProps {
  severity: Severity | string;
  className?: string;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity, className = '' }) => {
  const sevUpper = (severity || 'LOW').toUpperCase();

  let badgeStyles = 'bg-green-50 text-green-600 border-green-200';
  if (sevUpper === 'CRITICAL') {
    badgeStyles = 'bg-red-50 text-red-600 border-red-200';
  } else if (sevUpper === 'HIGH') {
    badgeStyles = 'bg-orange-50 text-orange-600 border-orange-200';
  } else if (sevUpper === 'MEDIUM') {
    badgeStyles = 'bg-yellow-50 text-yellow-600 border-yellow-200';
  }

  return (
    <span
      className={`inline-flex items-center justify-center font-medium rounded-full border px-2.5 py-0.5 text-xs ${badgeStyles} ${className}`}
    >
      {sevUpper}
    </span>
  );
};
