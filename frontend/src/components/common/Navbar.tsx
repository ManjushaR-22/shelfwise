/**
 * Navbar.tsx
 * Top header for the ShelfWise Library Management System.
 * Clean, modern, professional layout without fictional identities or implementation jargon.
 */

import React, { useState } from 'react';
import { BookOpen, Undo2, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const Navbar: React.FC = () => {
  const { showToast } = useToast();
  const [isUndoing, setIsUndoing] = useState(false);

  const handleGlobalUndo = async () => {
    setIsUndoing(true);
    try {
      const res = await api.undoLastAction();
      if (res.success) {
        showToast({
          type: 'success',
          title: 'Action Reverted',
          message: res.message,
        });
        window.dispatchEvent(new Event('shelfwise-data-updated'));
      } else {
        showToast({
          type: 'info',
          title: 'Nothing to Undo',
          message: res.message || 'There are no recent operations to revert.',
        });
      }
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Undo Failed',
        message: err.message,
      });
    } finally {
      setIsUndoing(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-700 flex items-center justify-center text-white shadow-sm">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-tight text-slate-900">ShelfWise</span>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[11px] font-semibold rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                Library Management
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">Circulation, Catalog & Member Services</p>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-3">
          {/* System Status indicator */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>System Active</span>
          </div>

          {/* Undo Action Button */}
          <button
            onClick={handleGlobalUndo}
            disabled={isUndoing}
            title="Revert the most recent book addition, edit, deletion, or return"
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded-xl transition-colors shadow-xs"
          >
            <Undo2 className={`w-4 h-4 text-blue-600 ${isUndoing ? 'animate-spin' : ''}`} />
            <span>Undo Recent Action</span>
          </button>
        </div>
      </div>
    </header>
  );
};
