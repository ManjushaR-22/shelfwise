/**
 * Sidebar.tsx
 * Clean, practical navigation sidebar for library management.
 */

import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  ArrowLeftRight,
  Clock,
  AlertCircle,
  Users,
  BarChart3,
  HelpCircle,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/books', label: 'Book Collection', icon: BookOpen },
    { to: '/circulation', label: 'Issue & Return', icon: ArrowLeftRight },
    { to: '/reservations', label: 'Reservations', icon: Clock },
    { to: '/overdue', label: 'Overdue Books & Fines', icon: AlertCircle },
    { to: '/members', label: 'Members', icon: Users },
    { to: '/reports', label: 'Reports', icon: BarChart3 },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 min-h-[calc(100vh-4rem)] border-r border-slate-800 shadow-xl">
      {/* Console Section Header */}
      <div className="p-4 border-b border-slate-800/80 bg-slate-950/40">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
          Library Administration
        </span>
      </div>

      {/* Nav List */}
      <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-semibold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer System Info */}
      <div className="p-4 m-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs space-y-1">
        <p className="font-semibold text-slate-300">ShelfWise System</p>
        <p className="text-[11px] text-slate-500">Local Database: Connected</p>
        <p className="text-[10px] text-slate-600 font-mono">Status: Ready</p>
      </div>
    </aside>
  );
};
