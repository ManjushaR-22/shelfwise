/**
 * DynamicArrayVisualizer.tsx
 * Visualizes dynamic resizing, doubling capacity, and slot occupancy.
 */

import React, { useState } from 'react';
import { Layers, Plus, Trash2, ArrowRight } from 'lucide-react';

interface DynamicArrayVisualizerProps {
  stats: {
    size: number;
    capacity: number;
    loadFactor: number;
    rawSlots: Array<{ index: number; isFilled: boolean; value: any }>;
  };
}

export const DynamicArrayVisualizer: React.FC<DynamicArrayVisualizerProps> = ({ stats }) => {
  const [highlightIdx, setHighlightIdx] = useState<number | null>(null);

  return (
    <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60">
          <p className="text-[11px] font-bold uppercase text-slate-400">Current Size (n)</p>
          <p className="text-2xl font-extrabold text-blue-400 font-mono mt-1">{stats.size}</p>
        </div>
        <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60">
          <p className="text-[11px] font-bold uppercase text-slate-400">Allocated Capacity</p>
          <p className="text-2xl font-extrabold text-indigo-400 font-mono mt-1">{stats.capacity}</p>
        </div>
        <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60">
          <p className="text-[11px] font-bold uppercase text-slate-400">Load Factor</p>
          <p className="text-2xl font-extrabold text-emerald-400 font-mono mt-1">{stats.loadFactor}</p>
        </div>
        <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/60">
          <p className="text-[11px] font-bold uppercase text-slate-400">Amortized Cost</p>
          <p className="text-2xl font-extrabold text-amber-400 font-mono mt-1">O(1)</p>
        </div>
      </div>

      {/* Progress Bar of Capacity */}
      <div>
        <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5 font-mono">
          <span>Capacity Usage ({stats.size}/{stats.capacity})</span>
          <span>{Math.round((stats.size / stats.capacity) * 100)}%</span>
        </div>
        <div className="h-3 rounded-full bg-slate-800 overflow-hidden border border-slate-700/50 flex">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
            style={{ width: `${Math.min(100, (stats.size / stats.capacity) * 100)}%` }}
          />
        </div>
      </div>

      {/* Memory Slot Buffer */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-400" />
          <span>Contiguous Memory Buffer (Array Slots)</span>
        </p>

        <div className="grid grid-cols-4 sm:grid-cols-8 md:grid-cols-12 gap-2 max-h-56 overflow-y-auto p-1">
          {stats.rawSlots.map((slot) => (
            <div
              key={slot.index}
              onMouseEnter={() => setHighlightIdx(slot.index)}
              onMouseLeave={() => setHighlightIdx(null)}
              className={`p-2.5 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                slot.isFilled
                  ? 'bg-blue-950/60 border-blue-500/50 hover:border-blue-400 hover:bg-blue-900/60'
                  : 'bg-slate-950/40 border-slate-800 text-slate-600 border-dashed'
              } ${highlightIdx === slot.index ? 'ring-2 ring-blue-400 scale-105' : ''}`}
            >
              <span className="text-[10px] font-mono text-slate-500">[{slot.index}]</span>
              <span className={`text-xs font-bold font-mono mt-1 truncate max-w-[60px] ${slot.isFilled ? 'text-blue-200' : 'text-slate-600'}`}>
                {slot.isFilled ? `#${slot.value?.id || slot.index}` : 'null'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Selected Slot Inspector */}
      {highlightIdx !== null && stats.rawSlots[highlightIdx] && stats.rawSlots[highlightIdx].isFilled && (
        <div className="p-3.5 rounded-xl bg-blue-950/40 border border-blue-800/60 text-xs animate-in fade-in">
          <span className="font-bold text-blue-300 font-mono">Slot [{highlightIdx}]: </span>
          <span className="font-semibold text-white">
            {stats.rawSlots[highlightIdx].value?.title || 'Book Object'}
          </span>
          <span className="text-slate-400 ml-2">
            (ISBN: {stats.rawSlots[highlightIdx].value?.isbn || 'N/A'}, Copies: {stats.rawSlots[highlightIdx].value?.available_copies})
          </span>
        </div>
      )}
    </div>
  );
};
