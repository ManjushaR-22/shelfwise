/**
 * CircularQueueVisualizer.tsx
 * Visualizes the Ring Buffer / Circular Queue for background notification tasks.
 */

import React, { useState } from 'react';
import { RotateCw, Bell, Plus, Minus, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

interface CircularQueueVisualizerProps {
  queueData: {
    capacity: number;
    size: number;
    slots: Array<{
      slotIndex: number;
      value: any;
      isHead: boolean;
      isTail: boolean;
      isOccupied: boolean;
    }>;
  };
  onRefresh: () => void;
}

export const CircularQueueVisualizer: React.FC<CircularQueueVisualizerProps> = ({
  queueData,
  onRefresh,
}) => {
  const { showToast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleEnqueue = async () => {
    setIsProcessing(true);
    try {
      const titles = ['Due Date Reminder', 'Overdue Audit', 'New Arrival Notice', 'System Health Check'];
      const randomTitle = titles[Math.floor(Math.random() * titles.length)];
      await api.enqueueCircularNotification(randomTitle, `Recurring background task dispatched at ${new Date().toLocaleTimeString()}`);
      showToast({ type: 'success', title: 'CircularQueue.enqueue()', message: `Enqueued: ${randomTitle}` });
      onRefresh();
    } catch (e: any) {
      showToast({ type: 'error', title: 'Enqueue Error', message: e.message });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDequeue = async () => {
    setIsProcessing(true);
    try {
      const res = await api.dequeueCircularNotification();
      if (res.dequeued) {
        showToast({ type: 'info', title: 'CircularQueue.dequeue()', message: `Processed: ${res.dequeued.title}` });
      } else {
        showToast({ type: 'warning', title: 'Circular Queue Empty', message: 'No tasks to dequeue.' });
      }
      onRefresh();
    } catch (e: any) {
      showToast({ type: 'error', title: 'Dequeue Error', message: e.message });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <RotateCw className="w-5 h-5 text-cyan-400" />
            <span>Circular Queue / Ring Buffer</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Fixed-capacity notification dispatcher with modular arithmetic: (rear + 1) % capacity
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleEnqueue}
            disabled={isProcessing}
            className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 font-bold text-xs text-white shadow-md flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Enqueue Task</span>
          </button>
          <button
            onClick={handleDequeue}
            disabled={isProcessing || queueData.size === 0}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 font-bold text-xs text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-all"
          >
            <Minus className="w-3.5 h-3.5" />
            <span>Dequeue Task</span>
          </button>
        </div>
      </div>

      {/* Ring Slots Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
        {queueData.slots.map((slot) => (
          <div
            key={slot.slotIndex}
            className={`p-3 rounded-2xl border flex flex-col items-center justify-between text-center relative transition-all min-h-[110px] ${
              slot.isOccupied
                ? 'bg-cyan-950/40 border-cyan-500/50 shadow-md shadow-cyan-500/10'
                : 'bg-slate-950/30 border-slate-800 text-slate-600 border-dashed'
            }`}
          >
            {/* Slot index */}
            <span className="text-[10px] font-mono text-slate-500">Slot {slot.slotIndex}</span>

            {/* Pointer Badges */}
            <div className="flex flex-col gap-1 my-1">
              {slot.isHead && (
                <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-[9px] font-extrabold uppercase text-slate-950 font-mono shadow-xs">
                  HEAD
                </span>
              )}
              {slot.isTail && (
                <span className="px-1.5 py-0.5 rounded bg-cyan-400 text-[9px] font-extrabold uppercase text-slate-950 font-mono shadow-xs">
                  TAIL
                </span>
              )}
            </div>

            {/* Task Payload */}
            <div className="w-full">
              {slot.isOccupied ? (
                <p className="text-[11px] font-bold text-cyan-200 truncate">
                  {slot.value?.title || 'Notification'}
                </p>
              ) : (
                <span className="text-[10px] text-slate-700 font-mono">[empty]</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Math Explanation footer */}
      <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
        <span>Capacity: {queueData.capacity} | Active Elements: {queueData.size}</span>
        <span className="text-cyan-400">Time Complexity: O(1) strictly constant</span>
      </div>
    </div>
  );
};
