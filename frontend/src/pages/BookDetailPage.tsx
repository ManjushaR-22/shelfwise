/**
 * BookDetailPage.tsx
 * Complete Book Details page with navigation history and suggested titles.
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  MapPin,
  Calendar,
  Share2,
  Clock,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Building2,
  Sparkles,
  Layers,
} from 'lucide-react';
import { Book } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const BookDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [book, setBook] = useState<Book | null>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [dllState, setDllState] = useState<{ canGoBack: boolean; canGoForward: boolean } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadBook = async (bookId: number) => {
    setIsLoading(true);
    try {
      const b = await api.getBookById(bookId, user?.id || 1);
      setBook(b);

      // Recommendations engine
      const recs = await api.getRecommendations(bookId);
      setRecommendations(recs.recommendations || []);

      // Recently viewed navigation state
      const history = await api.getRecentlyViewed(user?.id || 1);
      setDllState({
        canGoBack: history.canGoBack,
        canGoForward: history.canGoForward,
      });
    } catch (e: any) {
      showToast({ type: 'error', title: 'Error', message: e.message });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadBook(Number(id));
  }, [id]);

  const handleNavigateHistory = async (direction: 'back' | 'forward') => {
    try {
      const res = await api.navigateRecentlyViewed(user?.id || 1, direction);
      if (res.current) {
        navigate(`/book/${res.current.id}`);
      }
    } catch (e: any) {
      console.error(e);
    }
  };

  const handleBorrow = async () => {
    if (!book) return;
    try {
      const res = await api.issueBook(book.id, user?.id || 1);
      showToast({ type: 'success', title: 'Book Borrowed', message: res.message });
      loadBook(book.id);
    } catch (e: any) {
      showToast({ type: 'error', title: 'Cannot Borrow', message: e.message });
    }
  };

  const handleReserve = async () => {
    if (!book) return;
    try {
      const res = await api.reserveBook(book.id, user?.id || 1);
      showToast({
        type: 'success',
        title: 'Reservation Placed',
        message: 'You have been added to the reservation list for this title.',
      });
      loadBook(book.id);
    } catch (e: any) {
      showToast({ type: 'error', title: 'Reservation Failed', message: e.message });
    }
  };

  if (isLoading || !book) {
    return (
      <div className="text-center py-24 text-slate-500">
        <p className="text-sm font-semibold">Loading book details...</p>
      </div>
    );
  }

  const isAvailable = book.available_copies > 0;

  return (
    <div className="space-y-8 pb-16 max-w-5xl mx-auto">
      {/* Top Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <button
          onClick={() => navigate('/books')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Collection</span>
        </button>

        {/* Recently Viewed History Navigator */}
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-600">History:</span>
          <button
            onClick={() => handleNavigateHistory('back')}
            disabled={!dllState?.canGoBack}
            className="p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30 rounded transition-colors"
            title="Previous viewed book"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10px] text-slate-400">|</span>
          <button
            onClick={() => handleNavigateHistory('forward')}
            disabled={!dllState?.canGoForward}
            className="p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30 rounded transition-colors"
            title="Next viewed book"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Details Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden grid grid-cols-1 md:grid-cols-3 gap-8 p-6 md:p-8">
        {/* Book Cover */}
        <div className="relative rounded-2xl overflow-hidden bg-slate-100 shadow-md h-80 md:h-auto border border-slate-200">
          <img
            src={book.cover_url || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80'}
            alt={book.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Info & Operations */}
        <div className="md:col-span-2 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                {book.category_name || 'General Academic'}
              </span>
              <span className="text-xs text-slate-400 font-mono">ISBN: {book.isbn}</span>
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
              {book.title}
            </h1>
            <p className="text-sm font-semibold text-slate-600 mt-1">Author: {book.author}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Location</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span className="truncate">{book.shelf_location || 'Floor 1 - Section A'}</span>
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Publisher</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="truncate">{book.publisher || 'University Press'}</span>
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Year</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  {book.publication_year}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Availability</span>
                <span className={`font-bold flex items-center gap-1 mt-0.5 ${isAvailable ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {isAvailable ? `${book.available_copies} of ${book.total_copies} on shelf` : 'All copies issued'}
                </span>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-1">Book Summary</h3>
              <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
                {book.description || 'No detailed summary provided for this catalog record.'}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
            {isAvailable ? (
              <button
                onClick={handleBorrow}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-600/20 flex items-center gap-2 transition-all"
              >
                <BookOpen className="w-4 h-4" />
                <span>Issue / Borrow Copy (14 Days)</span>
              </button>
            ) : (
              <button
                onClick={handleReserve}
                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-md shadow-amber-500/20 flex items-center gap-2 transition-all"
              >
                <Clock className="w-4 h-4" />
                <span>Place Hold / Reserve Book</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Suggested Reading Section */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Share2 className="w-5 h-5 text-blue-600" />
            <span>Related Books & Suggested Reading</span>
          </h2>
          <p className="text-xs text-slate-500">
            Titles with related subject matters, shared authors, and frequent co-borrowing affinity.
          </p>
        </div>

        {recommendations.length === 0 ? (
          <p className="text-xs text-slate-400 italic">No related titles currently indexed.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendations.map((rec: any, idx: number) => (
              <div
                key={idx}
                onClick={() => navigate(`/book/${rec.book?.id}`)}
                className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-blue-400 hover:shadow-md cursor-pointer transition-all flex items-start gap-3"
              >
                <img
                  src={rec.book?.cover_url || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=120&q=80'}
                  alt={rec.book?.title}
                  className="w-14 h-20 object-cover rounded-lg shrink-0 shadow-xs border border-slate-200"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block truncate">
                    {rec.reason}
                  </span>
                  <h4 className="font-bold text-xs text-slate-900 truncate mt-0.5">{rec.book?.title}</h4>
                  <p className="text-[11px] text-slate-500 truncate">{rec.book?.author}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Publisher: {rec.book?.publisher || 'Academic Press'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
