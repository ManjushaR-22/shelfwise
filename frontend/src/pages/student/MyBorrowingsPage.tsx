/**
 * MyBorrowingsPage.tsx
 * Student's chronological borrowing history visualized as a Singly Linked List.
 */

import React, { useState, useEffect } from 'react';
import { History, ArrowRight, BookOpen, Clock, AlertCircle, CheckCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { BorrowRecord } from '../../types';

export const MyBorrowingsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [historyData, setHistoryData] = useState<{
    records: BorrowRecord[];
    chain: Array<{ id: number; data: BorrowRecord; hasNext: boolean }>;
    size: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadHistory = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const res = await api.getStudentHistory(user.id);
      setHistoryData(res);
    } catch (e: any) {
      showToast({ type: 'error', title: 'Error', message: e.message });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [user]);

  return (
    <div className="space-y-8 pb-16 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <History className="w-6 h-6 text-blue-600" />
          <span>My Borrowing History (Singly Linked List)</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Chronological reading record maintained as a Singly Linked List where each node links to the subsequent borrow transaction.
        </p>
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-slate-400 text-xs">Loading reading chain...</div>
      ) : !historyData || historyData.records.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-500">
          <BookOpen className="w-10 h-10 mx-auto text-slate-300 mb-2 stroke-1" />
          <p className="font-bold text-sm">No borrowing history on record</p>
          <p className="text-xs text-slate-400 mt-1">Check out books from the catalogue to start your reading chain.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Linked List Visual Chain */}
          <div className="p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                Singly Linked List Node Chain ({historyData.size} nodes)
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                head.next traversal: O(n)
              </span>
            </div>

            <div className="flex items-center gap-3 overflow-x-auto py-3 scrollbar-thin">
              <div className="px-2.5 py-1.5 rounded-lg bg-emerald-950 border border-emerald-700 text-emerald-400 font-mono text-[10px] font-bold shrink-0">
                HEAD
              </div>

              {historyData.chain.map((node, idx) => (
                <React.Fragment key={idx}>
                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-700/80 min-w-[210px] shrink-0 space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span>Node #{node.id}</span>
                      <span className={`px-1.5 py-0.5 rounded font-bold uppercase ${
                        node.data.status === 'returned'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : node.data.status === 'overdue'
                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                          : 'bg-blue-950 text-blue-300 border border-blue-800'
                      }`}>
                        {node.data.status}
                      </span>
                    </div>

                    <p className="font-bold text-xs text-white truncate" title={node.data.book_title}>
                      {node.data.book_title}
                    </p>

                    <div className="text-[10px] font-mono text-slate-400 space-y-0.5">
                      <p>Issued: {node.data.issue_date}</p>
                      <p>Due: {node.data.due_date}</p>
                      {node.data.return_date && <p className="text-emerald-400">Returned: {node.data.return_date}</p>}
                    </div>

                    <div className="pt-2 border-t border-slate-800 text-[10px] font-mono text-slate-500">
                      next: {node.hasNext ? `pointer -> [Node #${node.id + 1}]` : 'null (TAIL)'}
                    </div>
                  </div>

                  {node.hasNext ? (
                    <ArrowRight className="w-5 h-5 text-blue-400 shrink-0" />
                  ) : (
                    <div className="px-2.5 py-1.5 rounded-lg bg-rose-950 border border-rose-700 text-rose-400 font-mono text-[10px] font-bold shrink-0">
                      NULL (TAIL)
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Table View */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-4 px-6 bg-slate-50 border-b border-slate-200">
              <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider">Detailed Chronology Table</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-6">Book Title</th>
                    <th className="py-3 px-6">Author</th>
                    <th className="py-3 px-6">Issue Date</th>
                    <th className="py-3 px-6">Due Date</th>
                    <th className="py-3 px-6">Return Date</th>
                    <th className="py-3 px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {historyData.records.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-6 font-bold text-slate-800">{r.book_title}</td>
                      <td className="py-3.5 px-6 text-slate-600">{r.book_author}</td>
                      <td className="py-3.5 px-6 font-mono text-slate-500">{r.issue_date}</td>
                      <td className="py-3.5 px-6 font-mono text-slate-500">{r.due_date}</td>
                      <td className="py-3.5 px-6 font-mono text-slate-500">{r.return_date || '—'}</td>
                      <td className="py-3.5 px-6">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          r.status === 'returned'
                            ? 'bg-emerald-100 text-emerald-800'
                            : r.status === 'overdue'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {r.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
