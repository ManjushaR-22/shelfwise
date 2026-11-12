/**
 * BookCard.tsx
 * Professional book card with stock status and librarian action controls.
 */

import React from 'react';
import { Book as BookType } from '../../types';
import { BookOpen, MapPin, Calendar, Edit2, Trash2, ArrowUpRight } from 'lucide-react';

interface BookCardProps {
  book: BookType;
  onEdit?: (book: BookType) => void;
  onDelete?: (book: BookType) => void;
  onView?: (book: BookType) => void;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  onEdit,
  onDelete,
  onView,
}) => {
  const isAvailable = book.available_copies > 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-lg hover:border-slate-300 transition-all duration-200 flex flex-col overflow-hidden group">
      {/* Cover & Badges */}
      <div className="relative h-44 bg-slate-100 overflow-hidden cursor-pointer" onClick={() => onView?.(book)}>
        <img
          src={book.cover_url || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80'}
          alt={book.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/20" />

        {/* Stock Badge */}
        <div className="absolute top-2.5 left-2.5">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold backdrop-blur-md shadow-xs ${
              isAvailable
                ? 'bg-emerald-600/90 text-white'
                : 'bg-amber-600/90 text-white'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isAvailable ? 'bg-emerald-200' : 'bg-amber-200'}`} />
            {isAvailable ? `${book.available_copies} of ${book.total_copies} available` : '0 available on shelf'}
          </span>
        </div>

        {/* Category at bottom of cover */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-white text-[11px]">
          <span className="font-semibold bg-black/40 backdrop-blur-md px-2 py-0.5 rounded-md truncate max-w-[190px]">
            {book.category_name || 'General Collection'}
          </span>
          <span className="font-mono text-slate-300">{book.publication_year}</span>
        </div>
      </div>

      {/* Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3
            onClick={() => onView?.(book)}
            className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1 cursor-pointer"
            title={book.title}
          >
            {book.title}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 line-clamp-1 font-medium">{book.author}</p>

          <p className="text-[11px] text-slate-600 mt-2 line-clamp-2 leading-relaxed">
            {book.description || 'No description provided.'}
          </p>
        </div>

        {/* Metadata */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-1 truncate max-w-[150px]">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{book.shelf_location}</span>
          </div>
          <div className="font-mono text-[10px] text-slate-400">
            {book.isbn}
          </div>
        </div>

        {/* Action Controls */}
        <div className="mt-3 flex items-center gap-2">
          <button
            onClick={() => onEdit?.(book)}
            className="flex-1 py-1.5 px-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center justify-center gap-1.5"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Book</span>
          </button>
          <button
            onClick={() => onDelete?.(book)}
            className="py-1.5 px-2.5 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors flex items-center justify-center"
            title="Delete this book"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onView?.(book)}
            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-200"
            title="View Details"
          >
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
