/**
 * ReservationsPage.tsx
 * Clean administrative table for managing book reservations and waitlists.
 */

import React, { useState, useEffect } from 'react';
import { Clock, Search, CheckCircle, XCircle, RefreshCw, BookOpen, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const ReservationsPage: React.FC = () => {
  const { showToast } = useToast();
  const [reservations, setReservations] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const loadReservations = async () => {
    setIsLoading(true);
    try {
      const data = await api.getAllReservations();
      setReservations(data || []);
    } catch (e: any) {
      showToast({ type: 'error', title: 'Error', message: e.message });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadReservations();
    const handleUpdate = () => loadReservations();
    window.addEventListener('shelfwise-data-updated', handleUpdate);
    return () => window.removeEventListener('shelfwise-data-updated', handleUpdate);
  }, []);

  const handleCancel = async (id: number, bookTitle: string) => {
    if (!confirm(`Cancel the reservation for "${bookTitle}"?`)) return;

    setCancellingId(id);
    try {
      await api.cancelReservation(id);
      showToast({
        type: 'success',
        title: 'Reservation Cancelled',
        message: 'The hold request was removed and subsequent waitlist positions updated.',
      });
      loadReservations();
    } catch (err: any) {
      showToast({ type: 'error', title: 'Action Failed', message: err.message });
    } finally {
      setCancellingId(null);
    }
  };

  const filteredReservations = reservations.filter((r) => {
    const q = searchQuery.toLowerCase();
    return (
      r.book_title?.toLowerCase().includes(q) ||
      r.user_name?.toLowerCase().includes(q) ||
      r.user_member_id?.toLowerCase().includes(q) ||
      r.isbn?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 pb-16 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Clock className="w-6 h-6 text-amber-500" />
            <span>Book Reservations</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Active waitlist holds for currently checked-out titles. Copies are automatically offered in order of request.
          </p>
        </div>

        <button
          onClick={loadReservations}
          className="p-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-xl transition-colors shadow-xs"
          title="Refresh reservations"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Main Reservation Card & Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Search & Counter Bar */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by book title, member name, or ID..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <span className="text-xs font-medium text-slate-500">
            Total Active Holds: <strong className="text-slate-800">{filteredReservations.length}</strong>
          </span>
        </div>

        {/* Content Table or Empty State */}
        {isLoading ? (
          <div className="text-center py-20 text-slate-400 text-xs flex flex-col items-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
            <span>Loading active reservations...</span>
          </div>
        ) : filteredReservations.length === 0 ? (
          <div className="p-16 text-center text-slate-500 space-y-2">
            <CheckCircle className="w-12 h-12 mx-auto text-emerald-500 stroke-1" />
            <p className="font-bold text-sm text-slate-800">No Active Book Reservations</p>
            <p className="text-xs text-slate-400">All circulating titles have available shelf inventory.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-6">Book Title</th>
                  <th className="py-3 px-6">Member Name</th>
                  <th className="py-3 px-6">Reservation Date</th>
                  <th className="py-3 px-6 text-center">Queue Order</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReservations.map((r) => {
                  const isFirstInLine = r.queue_position === 1;
                  return (
                    <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-6">
                        <p className="font-bold text-slate-900">{r.book_title}</p>
                        <p className="text-[11px] text-slate-500">{r.book_author}</p>
                      </td>
                      <td className="py-3.5 px-6">
                        <p className="font-bold text-slate-800">{r.user_name}</p>
                        <span className="text-[10px] font-mono text-slate-400">{r.user_member_id}</span>
                      </td>
                      <td className="py-3.5 px-6 font-mono text-slate-500">
                        {r.reservation_date}
                      </td>
                      <td className="py-3.5 px-6 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            isFirstInLine
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {isFirstInLine ? 'Position #1 (Next)' : `Position #${r.queue_position}`}
                        </span>
                      </td>
                      <td className="py-3.5 px-6">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                          Awaiting Return
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <button
                          onClick={() => handleCancel(r.id, r.book_title)}
                          disabled={cancellingId === r.id}
                          className="px-3 py-1.5 text-rose-600 hover:text-white hover:bg-rose-600 border border-rose-200 hover:border-transparent rounded-lg font-semibold text-xs transition-colors"
                        >
                          {cancellingId === r.id ? 'Cancelling...' : 'Cancel Hold'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
