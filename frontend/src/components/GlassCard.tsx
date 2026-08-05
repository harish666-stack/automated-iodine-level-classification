import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  glow?: 'sky' | 'emerald' | 'amber' | 'purple' | 'none';
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = '', glow = 'none' }) => {
  const glowClasses = {
    sky: 'glow-sky',
    emerald: 'glow-emerald',
    amber: 'glow-amber',
    purple: 'glow-purple',
    none: '',
  };

  return (
    <div className={`glass-card rounded-2xl p-6 transition-all duration-300 ${glowClasses[glow]} ${className}`}>
      {children}
    </div>
  );
};
