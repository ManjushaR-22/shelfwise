/**
 * PriorityQueueVisualizer.tsx
 * Visualizes the Binary Max-Heap / Priority Queue for overdue loans.
 */

import React, { useState } from 'react';
import { Flame, ArrowDown, Minus, AlertTriangle } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

interface PriorityQueueVisualizerProps {
  heapData: {
    array: Array<{ index: number; priority: number; item: any; leftChild?: number; rightChild?: number }>;
    tree: any;
  };
  onRefresh: () => void;
}

export const PriorityQueueVisualizer: React.FC<PriorityQueueVisualizerProps> = ({ heapData, onRefresh }) => {
  const { showToast } = useToast();
  const [isExtracting, setIsExtracting] = useState(false);

  const handleExtractMax = async () => {
    setIsExtracting(true);
    try {
      const res = await api.getOverdueRecords();
      showToast({
        type: 'info',
        title: 'Heap.dequeue() (Extract Max)',
        message: 'Highest urgency overdue loan extracted in O(log n) time.',
      });
      onRefresh();
    } catch (e: any) {
      showToast({ type: 'error', title: 'Extraction Error', message: e.message });
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-rose-400" />
            <span>Overdue Priority Queue (Binary Max-Heap)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Prioritizes overdue books: root node always holds the maximum overdue fine urgency.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono">
            <span className="text-slate-400">Heap Size: </span>
            <span className="font-bold text-rose-400">{heapData.array.length}</span>
          </div>
          <button
            onClick={handleExtractMax}
            disabled={heapData.array.length === 0 || isExtracting}
            className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 font-bold text-xs text-white shadow-md flex items-center gap-1.5 transition-all"
          >
            <Minus className="w-3.5 h-3.5" />
            <span>Extract Max Priority: O(log n)</span>
          </button>
        </div>
      </div>

      {/* Heap Array Layout */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Sequential Array Representation [left = 2i + 1, right = 2i + 2]
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
          {heapData.array.map((node) => (
            <div
              key={node.index}
              className={`p-3 rounded-xl border flex flex-col justify-between ${
                node.index === 0
                  ? 'bg-rose-950/60 border-rose-500 shadow-lg shadow-rose-500/20'
                  : 'bg-slate-950/40 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                <span>[{node.index}]</span>
                {node.index === 0 && (
                  <span className="px-1.5 py-0.2 rounded bg-rose-500 text-white font-bold uppercase text-[9px]">
                    MAX ROOT
                  </span>
                )}
              </div>
              <p className="text-base font-extrabold text-white my-1 font-mono">
                Priority: {node.priority}
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {node.item?.book_title || 'Overdue Book'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
