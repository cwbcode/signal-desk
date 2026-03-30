import React from 'react';
import { Card } from './Card';

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  accent?: 'blue' | 'green' | 'amber' | 'red' | 'slate';
}

const accentClasses = {
  blue: 'border-l-blue-500',
  green: 'border-l-emerald-500',
  amber: 'border-l-amber-500',
  red: 'border-l-red-500',
  slate: 'border-l-slate-400',
};

export function StatCard({ label, value, subtitle, accent = 'slate' }: StatCardProps) {
  return (
    <Card className={`border-l-4 ${accentClasses[accent]}`} padding="md">
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
      {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
    </Card>
  );
}
