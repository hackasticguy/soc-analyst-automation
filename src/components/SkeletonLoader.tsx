import React from 'react';

export const SkeletonCard: React.FC<{ height?: string }> = ({ height = 'h-32' }) => (
  <div className={`w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 animate-pulse ${height}`}>
    <div className="h-4 bg-slate-100 rounded w-1/3 mb-3" />
    <div className="h-8 bg-slate-100/80 rounded w-1/2 mb-2" />
    <div className="h-3 bg-slate-100/60 rounded w-2/3" />
  </div>
);

export const SkeletonTable: React.FC = () => (
  <div className="w-full bg-white border border-slate-200 rounded-2xl p-4 animate-pulse space-y-3">
    <div className="h-6 bg-slate-100 rounded w-1/4 mb-4" />
    {[...Array(5)].map((_, i) => (
      <div key={i} className="h-10 bg-slate-100/60 rounded w-full" />
    ))}
  </div>
);
