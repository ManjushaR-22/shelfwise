/**
 * QueueVisualizer.tsx
 * Visualizes FIFO Reservation Waiting Lists (First-In, First-Out).
 */

import React from 'react';
import { Users, ArrowRight, Clock, UserCheck } from 'lucide-react';

interface QueueVisualizerProps {
  queues: Array<{
    bookId: number;
    size: number;
    waitingList: Array<{ position: number; data: any; isFront: boolean; isRear: boolean }>;
  }>;
}

export const QueueVisualizer: React.FC<QueueVisualizerProps> = ({ queues }) => {
  const activeQueues = queues.filter((q) => q.size > 0);

  return (
    <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
      <div>
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Users className="w-5 h-5 text-amber-400" />
          <span>FIFO Reservation Waitlist Queues</span>
        </h3>
        <p className="text-xs text-slate-400 mt-0.5">
          First student in line is automatically allocated the book upon check-in return.
        </p>
      </div>

      {activeQueues.length === 0 ? (
        <div className="text-center py-12 text-slate-500 rounded-xl bg-slate-950/40 border border-slate-800">
          <Clock className="w-8 h-8 mx-auto text-slate-700 mb-2" />
          <p className="font-semibold text-xs">All Book Copies In Stock (No Active Waitlists)</p>
          <p className="text-[11px] text-slate-600 mt-1">Reserve an unavailable title in the catalog to enqueue a student.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {activeQueues.map((q) => (
            <div key={q.bookId} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 font-mono">
                  Waitlist for Book #{q.bookId} ({q.size} student{q.size > 1 ? 's' : ''} in queue)
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  enqueue() / dequeue(): O(1)
                </span>
              </div>

              {/* Horizontal Pipeline */}
              <div className="flex items-center gap-2 overflow-x-auto p-2 scrollbar-thin">
                <div className="px-2 py-1 rounded bg-emerald-950 text-emerald-400 font-mono text-[10px] font-bold shrink-0 border border-emerald-800">
                  FRONT (dequeue)
                </div>

                {q.waitingList.map((item, idx) => (
                  <React.Fragment key={idx}>
                    <div
                      className={`p-3 rounded-xl border shrink-0 min-w-[170px] ${
                        item.isFront
                          ? 'bg-amber-950/50 border-amber-500/70 shadow-md shadow-amber-500/20'
                          : 'bg-slate-900 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                        <span className="font-mono font-bold text-amber-400">Pos #{item.position}</span>
                        {item.isFront && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 font-bold uppercase text-[9px]">
                            Next Up
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-white truncate">
                        {item.data?.user_name || `Student #${item.data?.user_id}`}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-1 truncate">
                        {item.data?.book_title}
                      </p>
                    </div>

                    {idx < q.waitingList.length - 1 && (
                      <ArrowRight className="w-4 h-4 text-slate-600 shrink-0" />
                    )}
                  </React.Fragment>
                ))}

                <div className="px-2 py-1 rounded bg-blue-950 text-blue-400 font-mono text-[10px] font-bold shrink-0 border border-blue-800">
                  REAR (enqueue)
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
