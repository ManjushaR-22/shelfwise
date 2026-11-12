/**
 * StudentDashboard.tsx
 * Student portal displaying active loans, due dates, reservation queues,
 * recently viewed books (DLL), and smart recommendations (Graph).
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  AlertTriangle,
  Compass,
  Share2,
  ArrowRight,
  RotateCcw,
  Sparkles,
  CheckCircle,
} from 'lucide-react';
import { BorrowRecord, Reservation, Book } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeLoans, setActiveLoans] = useState<BorrowRecord[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Book[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadStudentData = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const [loans, resList, viewed] = await Promise.all([
        api.getStudentActiveLoans(user.id),
        api.getStudentReservations(user.id),
        api.getRecentlyViewed(user.id),
      ]);

      setActiveLoans(loans);
      setReservations(resList);
      setRecentlyViewed(viewed.books);

      // If student has active loans, fetch recommendations for the first borrowed book
      if (loans.length > 0) {
        const recs = await api.getRecommendations(loans[0].book_id);
        setRecommendations(recs.recommendations);
      } else {
        // Fallback recommendations for book 1
        const recs = await api.getRecommendations(1);
        setRecommendations(recs.recommendations);
      }
    } catch (e: any) {
      showToast({ type: 'error', title: 'Error loading student hub', message: e.message });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStudentData();
    const handleUpdate = () => loadStudentData();
    window.addEventListener('shelfwise-data-updated', handleUpdate);
    return () => window.removeEventListener('shelfwise-data-updated', handleUpdate);
  }, [user]);

  const handleReturn = async (borrowId: number) => {
    try {
      const res = await api.returnBook(borrowId);
      showToast({
        type: 'success',
        title: 'Book Returned',
        message: res.message,
      });
      loadStudentData();
    } catch (e: any) {
      showToast({ type: 'error', title: 'Return Failed', message: e.message });
    }
  };

  const handleCancelReservation = async (resId: number) => {
    try {
      await api.cancelReservation(resId);
      showToast({ type: 'info', title: 'Reservation Cancelled', message: 'Removed from FIFO queue.' });
      loadStudentData();
    } catch (e: any) {
      showToast({ type: 'error', title: 'Error', message: e.message });
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Welcome Hero Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-200 border border-blue-400/30">
            Student Portal • {user?.member_id}
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold mt-3 tracking-tight">
            Welcome back, {user?.name}
          </h1>
          <p className="text-xs md:text-sm text-slate-300 mt-2 leading-relaxed">
            You currently hold <strong className="text-white">{activeLoans.length} of {user?.borrow_limit || 3}</strong> allowed books.
            Explore new research titles or track your waiting list positions below.
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-6">
            <button
              onClick={() => navigate('/catalog')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition-colors flex items-center gap-1.5"
            >
              <BookOpen className="w-4 h-4" />
              <span>Browse Complete Catalogue</span>
            </button>
            <button
              onClick={() => navigate('/student/history')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold backdrop-blur-md transition-colors"
            >
              View Linked List History
            </button>
          </div>
        </div>
      </div>

      {/* Active Borrowed Books Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              <span>Currently Borrowed Books ({activeLoans.length})</span>
            </h2>
            <p className="text-xs text-slate-500">Track due dates and manage returns</p>
          </div>
        </div>

        {activeLoans.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center text-slate-500 space-y-2">
            <BookOpen className="w-10 h-10 mx-auto text-slate-300 stroke-1" />
            <p className="text-xs font-bold text-slate-700">No books currently borrowed</p>
            <p className="text-[11px] text-slate-400">Head to the catalogue to check out books.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeLoans.map((loan) => {
              const isOverdue = loan.status === 'overdue';
              return (
                <div key={loan.id} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex gap-3 justify-between">
                  <div className="flex-1 min-w-0">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase mb-1 ${
                        isOverdue
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {isOverdue ? `Overdue (${loan.days_overdue} days)` : 'Active Loan'}
                    </span>
                    <h3 className="font-bold text-xs text-slate-900 truncate">{loan.book_title}</h3>
                    <p className="text-[11px] text-slate-500 truncate">{loan.book_author}</p>
                    <p className="text-[10px] text-slate-400 mt-2 font-mono">
                      Due: {loan.due_date}
                    </p>
                    {isOverdue && loan.fine_amount > 0 && (
                      <p className="text-xs font-bold text-rose-600 font-mono mt-1">
                        Accrued Fine: ${loan.fine_amount.toFixed(2)}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col justify-end">
                    <button
                      onClick={() => handleReturn(loan.id)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 rounded-lg text-xs font-semibold border border-slate-200 transition-colors"
                    >
                      Return
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Pending Reservations (FIFO Queue) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" />
              <span>Pending Reservations (FIFO Queue Waitlist)</span>
            </h2>
            <p className="text-xs text-slate-500">
              When unavailable copies are returned, books are allocated to waitlist students in First-In First-Out order.
            </p>
          </div>
        </div>

        {reservations.length === 0 ? (
          <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center text-slate-400 text-xs">
            You have no active book reservations.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reservations.map((res) => (
              <div key={res.id} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 font-mono">
                    Queue Position #{res.queue_position}
                  </span>
                  <h4 className="font-bold text-xs text-slate-900 mt-1 truncate max-w-[200px]">{res.book_title}</h4>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">Reserved on: {res.reservation_date}</p>
                </div>
                <button
                  onClick={() => handleCancelReservation(res.id)}
                  className="text-xs text-slate-400 hover:text-rose-600 transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recently Viewed Carousel (Doubly Linked List) */}
      {recentlyViewed.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Compass className="w-5 h-5 text-blue-600" />
                <span>Recently Viewed Titles (Doubly Linked List)</span>
              </h2>
              <p className="text-xs text-slate-500">Maintained as a bidirectional session browsing list</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {recentlyViewed.map((b) => (
              <div
                key={b.id}
                onClick={() => navigate(`/book/${b.id}`)}
                className="p-3 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-md cursor-pointer transition-all flex flex-col items-center text-center group"
              >
                <img
                  src={b.cover_url || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80'}
                  alt={b.title}
                  className="w-16 h-24 object-cover rounded-md mb-2 shadow-xs group-hover:scale-105 transition-transform"
                />
                <h4 className="font-bold text-[11px] text-slate-900 line-clamp-1 group-hover:text-blue-600">{b.title}</h4>
                <p className="text-[10px] text-slate-500 line-clamp-1">{b.author}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Books (Graph BFS) */}
      {recommendations.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Share2 className="w-5 h-5 text-indigo-600" />
                <span>Recommended for You (Graph BFS Engine)</span>
              </h2>
              <p className="text-xs text-slate-500">
                Tailored based on your active loans and collaborative reading affinities
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendations.map((rec: any, idx: number) => (
              <div
                key={idx}
                onClick={() => navigate(`/book/${rec.book?.id}`)}
                className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-indigo-400 hover:shadow-md cursor-pointer transition-all flex items-start gap-3"
              >
                <img
                  src={rec.book?.cover_url || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80'}
                  alt={rec.book?.title}
                  className="w-14 h-20 object-cover rounded-lg shrink-0 shadow-xs"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block truncate">
                    {rec.reason}
                  </span>
                  <h4 className="font-bold text-xs text-slate-900 truncate mt-0.5">{rec.book?.title}</h4>
                  <p className="text-[11px] text-slate-500 truncate">{rec.book?.author}</p>
                  <div className="mt-2 text-[10px] font-mono text-emerald-600 font-bold">
                    Affinity Score: {rec.score} pts
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
