/**
 * StatCard.tsx
 * Modern KPI dashboard card with subtle gradient accent and icon badge.
 */

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: 'blue' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate';
  badge?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'blue',
  badge,
}) => {
  const colorMap = {
    blue: {
      bg: 'bg-blue-50 text-blue-700 border-blue-100',
      iconBg: 'bg-blue-600 text-white shadow-blue-500/20',
    },
    indigo: {
      bg: 'bg-indigo-50 text-indigo-700 border-indigo-100',
      iconBg: 'bg-indigo-600 text-white shadow-indigo-500/20',
    },
    emerald: {
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      iconBg: 'bg-emerald-600 text-white shadow-emerald-500/20',
    },
    amber: {
      bg: 'bg-amber-50 text-amber-700 border-amber-100',
      iconBg: 'bg-amber-600 text-white shadow-amber-500/20',
    },
    rose: {
      bg: 'bg-rose-50 text-rose-700 border-rose-100',
      iconBg: 'bg-rose-600 text-white shadow-rose-500/20',
    },
    slate: {
      bg: 'bg-slate-100 text-slate-700 border-slate-200',
      iconBg: 'bg-slate-700 text-white shadow-slate-500/20',
    },
  };

  const scheme = colorMap[color];

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{title}</span>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-md ${scheme.iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <div className="text-2xl font-extrabold text-slate-900 tracking-tight">{value}</div>
        {badge && (
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${scheme.bg}`}>
            {badge}
          </span>
        )}
      </div>

      {subtitle && <p className="text-[11px] text-slate-500 mt-2 font-medium">{subtitle}</p>}
    </div>
  );
};
