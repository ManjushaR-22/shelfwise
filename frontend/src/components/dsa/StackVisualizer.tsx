/**
 * StackVisualizer.tsx
 * Visualizes the Administrative Undo Stack (LIFO: Last-In, First-Out).
 */

import React, { useState } from 'react';
import { ArrowDown, Undo2, ArrowUp, Layers } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

interface StackVisualizerProps {
  stackState: {
    size: number;
    isEmpty: boolean;
    items: Array<{ index: number; data: any; isTop: boolean }>;
  };
  onRefresh: () => void;
}

export const StackVisualizer: React.FC<StackVisualizerProps> = ({ stackState, onRefresh }) => {
  const { showToast } = useToast();
  const [isUndoing, setIsUndoing] = useState(false);

  const handlePopUndo = async () => {
    setIsUndoing(true);
    try {
      const res = await api.undoLastAction();
      if (res.success) {
        showToast({
          type: 'success',
          title: 'Stack.pop() Executed',
          message: res.message,
        });
        onRefresh();
      } else {
        showToast({
          type: 'info',
          title: 'Stack Empty',
          message: res.message || 'No items to pop.',
        });
      }
    } catch (e: any) {
      showToast({ type: 'error', title: 'Undo Error', message: e.message });
    } finally {
      setIsUndoing(false);
    }
  };

  return (
    <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
      {/* Metrics Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            <span>Administrative Undo Stack (LIFO)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Rollback stack preserving state changes (Deletions, Updates, Returns)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono">
            <span className="text-slate-400">Stack Depth: </span>
            <span className="font-bold text-indigo-400">{stackState.size}</span>
          </div>
          <button
            onClick={handlePopUndo}
            disabled={stackState.isEmpty || isUndoing}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:hover:bg-indigo-600 font-bold text-xs text-white shadow-md shadow-indigo-600/30 flex items-center gap-1.5 transition-all"
          >
            <Undo2 className="w-4 h-4" />
            <span>Stack.pop() [Undo Action]</span>
          </button>
        </div>
      </div>

      {/* Vertical Stack Chamber */}
      <div className="relative max-w-xl mx-auto p-4 rounded-2xl bg-slate-950/60 border-2 border-dashed border-slate-800 min-h-[300px] flex flex-col justify-end">
        {stackState.isEmpty ? (
          <div className="my-auto text-center py-12 text-slate-500">
            <Layers className="w-10 h-10 mx-auto text-slate-700 mb-2 stroke-1" />
            <p className="font-semibold text-xs">Stack is Empty (isEmpty() = true)</p>
            <p className="text-[11px] text-slate-600 mt-1">Perform book deletions, updates, or returns to push frames</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {stackState.items.map((frame, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border transition-all duration-300 flex items-center justify-between gap-3 ${
                  frame.isTop
                    ? 'bg-gradient-to-r from-indigo-950 to-blue-950 border-indigo-500 shadow-lg shadow-indigo-500/20'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-3">
                  {frame.isTop ? (
                    <div className="px-2 py-0.5 rounded bg-indigo-500 text-white font-mono font-bold text-[10px] animate-pulse">
                      TOP (peek)
                    </div>
                  ) : (
                    <span className="text-[10px] font-mono text-slate-500 w-12">
                      [Frame {frame.index}]
                    </span>
                  )}
                  <div>
                    <p className={`text-xs font-bold ${frame.isTop ? 'text-white' : 'text-slate-300'}`}>
                      {frame.data?.description || frame.data?.type}
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                      {frame.data?.timestamp} • Type: {frame.data?.type}
                    </p>
                  </div>
                </div>

                <div className="text-[10px] font-mono px-2 py-1 rounded bg-slate-800 text-slate-300">
                  O(1)
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Base of Stack */}
        <div className="mt-4 pt-2 border-t-2 border-slate-800 text-center text-[10px] font-mono uppercase tracking-widest text-slate-600">
          ─── Stack Base (Bottom) ───
        </div>
      </div>
    </div>
  );
};
