import React from 'react';

export const LoadingSkeleton: React.FC<{ className?: string }> = ({ className = 'h-6 w-full' }) => {
  return (
    <div className={`animate-pulse bg-slate-800/60 dark:bg-slate-800/60 light:bg-slate-200 rounded-lg ${className}`} />
  );
};

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-28 bg-slate-800/60 rounded-2xl p-4" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-80 bg-slate-800/60 rounded-2xl" />
        <div className="h-80 bg-slate-800/60 rounded-2xl" />
      </div>
      <div className="h-64 bg-slate-800/60 rounded-2xl" />
    </div>
  );
};
