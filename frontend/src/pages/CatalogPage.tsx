/**
 * CatalogPage.tsx
 * Professional Book Collection & Inventory management page with Card & Table views.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Filter,
  ArrowUpDown,
  Plus,
  RefreshCw,
  LayoutGrid,
  List,
  Eye,
  Edit2,
  Trash2,
  CheckCircle,
  AlertCircle,
  MapPin,
} from 'lucide-react';
import { AutocompleteSearch } from '../components/books/AutocompleteSearch';
import { BookCard } from '../components/books/BookCard';
import { BookModal } from '../components/books/BookModal';
import { Book, Category } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const CatalogPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'available' | 'out'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'title' | 'year' | 'popularity' | 'available'>('title');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const [isLoading, setIsLoading] = useState(true);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  const loadBooks = async () => {
    setIsLoading(true);
    try {
      const res = await api.getBooks({
        category: selectedCategory,
        search: searchQuery,
        sortBy,
        order: sortOrder,
        algorithm: 'quick',
      });
      setBooks(res.books);
    } catch (err: any) {
      showToast({ type: 'error', title: 'Failed to load books', message: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    api.getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    loadBooks();
  }, [selectedCategory, searchQuery, sortBy, sortOrder]);

  // Handle Borrow
  const handleBorrow = async (book: Book) => {
    try {
      const res = await api.issueBook(book.id, user?.id || 1);
      showToast({
        type: 'success',
        title: 'Book Borrowed Successfully',
        message: res.message,
      });
      loadBooks();
    } catch (err: any) {
      showToast({ type: 'error', title: 'Cannot Borrow Book', message: err.message });
    }
  };

  // Handle Reserve
  const handleReserve = async (book: Book) => {
    try {
      const res = await api.reserveBook(book.id, user?.id || 1);
      showToast({
        type: 'success',
        title: 'Joined Reservation Waitlist',
        message: res.message,
      });
      loadBooks();
    } catch (err: any) {
      showToast({ type: 'error', title: 'Reservation Failed', message: err.message });
    }
  };

  // Handle Delete
  const handleDelete = async (book: Book) => {
    if (!confirm(`Are you sure you want to remove "${book.title}" from the catalog?`)) return;
    try {
      const res = await api.deleteBook(book.id, user?.id || 1);
      showToast({
        type: 'success',
        title: 'Book Removed',
        message: res.message,
        undoLabel: 'Undo Delete',
        onUndo: async () => {
          await api.undoLastAction();
          loadBooks();
        },
      });
      loadBooks();
    } catch (err: any) {
      showToast({ type: 'error', title: 'Delete Failed', message: err.message });
    }
  };

  const handleSaveBook = async (bookData: Partial<Book>) => {
    if (editingBook) {
      await api.updateBook(editingBook.id, bookData, user?.id || 1);
      showToast({
        type: 'success',
        title: 'Book Updated',
        message: `Changes to "${bookData.title || editingBook.title}" saved.`,
        onUndo: async () => {
          await api.undoLastAction();
          loadBooks();
        },
      });
    } else {
      await api.addBook(bookData, user?.id || 1);
      showToast({
        type: 'success',
        title: 'Book Added',
        message: `"${bookData.title}" added to the library collection.`,
        onUndo: async () => {
          await api.undoLastAction();
          loadBooks();
        },
      });
    }
    loadBooks();
  };

  const handleView = (book: Book) => {
    navigate(`/book/${book.id}`);
  };

  // Filter books by stock availability
  const displayedBooks = books.filter((b) => {
    if (stockFilter === 'available') return b.available_copies > 0;
    if (stockFilter === 'out') return b.available_copies === 0;
    return true;
  });

  return (
    <div className="space-y-6 pb-16">
      {/* Header & Main Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Book Collection</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Browse, search, and manage the complete library inventory.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <AutocompleteSearch onSelect={(q) => setSearchQuery(q)} />

          <button
            onClick={() => {
              setEditingBook(null);
              setIsBookModalOpen(true);
            }}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-md shadow-blue-600/20 flex items-center gap-1.5 shrink-0 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Book</span>
          </button>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        {/* Left: Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-blue-600" />
              <span>Category:</span>
            </span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Categories ({categories.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Availability Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Availability:</span>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value as any)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Copies</option>
              <option value="available">Available on Shelf</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>

          {/* Sort By Field */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="title">Title (Alphabetical)</option>
              <option value="year">Publication Year</option>
              <option value="available">Available Copies</option>
              <option value="popularity">Most Borrowed</option>
            </select>
          </div>

          {/* Sort Order Button */}
          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 hover:bg-slate-100 rounded-lg font-semibold text-slate-700 flex items-center gap-1 transition-colors"
            title="Toggle sort direction"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <span className="uppercase">{sortOrder}</span>
          </button>
        </div>

        {/* Right: View Mode Toggle & Count */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-slate-500">
            Showing <strong className="text-slate-800">{displayedBooks.length}</strong> titles
          </span>

          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                viewMode === 'table'
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Table view"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                viewMode === 'grid'
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Card grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="text-center py-20 text-slate-400 text-xs flex flex-col items-center gap-2">
          <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
          <span>Loading book collection...</span>
        </div>
      ) : displayedBooks.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 text-slate-500 space-y-2">
          <BookOpen className="w-10 h-10 mx-auto text-slate-300 stroke-1" />
          <p className="font-bold text-sm">No books found matching the selected filters</p>
          <p className="text-xs text-slate-400">Try adjusting your search query or reset category filter.</p>
        </div>
      ) : viewMode === 'table' ? (
        /* Table View */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-6">Book Details</th>
                  <th className="py-3 px-6">Category</th>
                  <th className="py-3 px-6">Publisher / Year</th>
                  <th className="py-3 px-6">Shelf Location</th>
                  <th className="py-3 px-6 text-center">Copies</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedBooks.map((book) => {
                  const isAvailable = book.available_copies > 0;
                  return (
                    <tr key={book.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={book.cover_url || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=120&q=80'}
                            alt={book.title}
                            className="w-10 h-14 object-cover rounded-md border border-slate-200 shadow-xs shrink-0"
                          />
                          <div>
                            <button
                              onClick={() => handleView(book)}
                              className="font-bold text-slate-900 hover:text-blue-600 text-left line-clamp-1 transition-colors"
                            >
                              {book.title}
                            </button>
                            <p className="text-slate-500 text-[11px]">{book.author}</p>
                            <span className="text-[10px] font-mono text-slate-400">ISBN: {book.isbn}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-6">
                        <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700">
                          {book.category_name || 'General'}
                        </span>
                      </td>
                      <td className="py-3.5 px-6">
                        <p className="font-medium text-slate-700">{book.publisher || 'University Press'}</p>
                        <p className="text-[11px] text-slate-400 font-mono">{book.publication_year}</p>
                      </td>
                      <td className="py-3.5 px-6">
                        <span className="flex items-center gap-1 text-slate-600">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{book.shelf_location || 'Floor 1 - Section A'}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-center font-mono">
                        <span className="font-bold text-slate-900">{book.available_copies}</span>
                        <span className="text-slate-400"> / {book.total_copies}</span>
                      </td>
                      <td className="py-3.5 px-6">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isAvailable
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {isAvailable ? `${book.available_copies} Available` : 'All Issued'}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleView(book)}
                            className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View Book Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingBook(book);
                              setIsBookModalOpen(true);
                            }}
                            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            title="Edit Book"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(book)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Book"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid Card View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {displayedBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              onEdit={(b) => {
                setEditingBook(b);
                setIsBookModalOpen(true);
              }}
              onDelete={handleDelete}
              onView={handleView}
            />
          ))}
        </div>
      )}

      {/* Book Modal */}
      <BookModal
        isOpen={isBookModalOpen}
        book={editingBook}
        categories={categories}
        onClose={() => setIsBookModalOpen(false)}
        onSave={handleSaveBook}
      />
    </div>
  );
};
