/**
 * StudentReservationsPage.tsx
 * Student's active reservations and FIFO queue waitlist tracker.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, BookOpen, Trash2, CheckCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Reservation } from '../../types';

export const StudentReservationsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadReservations = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const res = await api.getStudentReservations(user.id);
      setReservations(res);
    } catch (e: any) {
      showToast({ type: 'error', title: 'Error', message: e.message });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadReservations();
  }, [user]);

  const handleCancel = async (id: number) => {
    try {
      await api.cancelReservation(id);
      showToast({ type: 'info', title: 'Reservation Cancelled', message: 'Removed from FIFO waitlist.' });
      loadReservations();
    } catch (e: any) {
      showToast({ type: 'error', title: 'Error', message: e.message });
    }
  };

  return (
    <div className="space-y-8 pb-16 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Clock className="w-6 h-6 text-amber-500" />
          <span>My Reserved Books (FIFO Queue)</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          When out-of-stock books are returned, they are allocated to students in order of queue position.
        </p>
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-slate-400 text-xs">Loading reservations...</div>
      ) : reservations.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 space-y-2">
          <Clock className="w-10 h-10 mx-auto text-slate-300 stroke-1" />
          <p className="font-bold text-sm">No Pending Reservations</p>
          <p className="text-xs text-slate-400">All books you need are either borrowed or available on shelves.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map((r) => (
            <div key={r.id} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                  <img
                    src={r.cover_url || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80'}
                    alt={r.book_title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-100 text-amber-800">
                    Queue Position #{r.queue_position}
                  </span>
                  <h3
                    onClick={() => navigate(`/book/${r.book_id}`)}
                    className="font-bold text-sm text-slate-900 hover:text-blue-600 cursor-pointer truncate mt-1"
                  >
                    {r.book_title}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">Reserved on: {r.reservation_date}</p>
                </div>
              </div>

              <button
                onClick={() => handleCancel(r.id)}
                className="px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors shrink-0"
              >
                Cancel Reservation
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
