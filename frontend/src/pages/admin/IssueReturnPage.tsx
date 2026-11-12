/**
 * IssueReturnPage.tsx
 * Professional circulation desk for book issuance and returns.
 */

import React, { useState, useEffect } from 'react';
import {
  ArrowLeftRight,
  CheckCircle,
  Search,
  BookOpen,
  Calendar,
  UserCheck,
  AlertCircle,
  Clock,
  RotateCcw,
  RefreshCw,
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Book, User as UserType } from '../../types';

export const IssueReturnPage: React.FC = () => {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'issue' | 'return'>('issue');
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<UserType[]>([]);
  const [issuedLoans, setIssuedLoans] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Issue Form State
  const [selectedBookId, setSelectedBookId] = useState<number | ''>('');
  const [selectedUserId, setSelectedUserId] = useState<number | ''>('');
  const [loanDays, setLoanDays] = useState<number>(14);
  const [isIssuing, setIsIssuing] = useState(false);

  // Return Filter State
  const [returnSearch, setReturnSearch] = useState('');
  const [isReturningId, setIsReturningId] = useState<number | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [bookRes, memberRes, issuedRes] = await Promise.all([
        api.getBooks({ sortBy: 'title', order: 'asc' }),
        api.getMembers(),
        api.getIssuedLoans(),
      ]);
      setBooks(bookRes.books);
      setMembers(memberRes.filter((m) => m.role === 'student'));
      setIssuedLoans(issuedRes);
    } catch (e: any) {
      showToast({ type: 'error', title: 'Error', message: e.message });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('shelfwise-data-updated', handleUpdate);
    return () => window.removeEventListener('shelfwise-data-updated', handleUpdate);
  }, []);

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookId || !selectedUserId) {
      showToast({ type: 'warning', title: 'Selection Incomplete', message: 'Please select both a book and a member.' });
      return;
    }

    const book = books.find((b) => b.id === Number(selectedBookId));
    if (book && book.available_copies <= 0) {
      showToast({ type: 'error', title: 'Out of Stock', message: 'No physical copies are currently available on the shelf.' });
      return;
    }

    setIsIssuing(true);
    try {
      const res = await api.issueBook(Number(selectedBookId), Number(selectedUserId));
      showToast({
        type: 'success',
        title: 'Book Issued Successfully',
        message: res.message,
        undoLabel: 'Undo Issue',
        onUndo: async () => {
          await api.undoLastAction();
          loadData();
        },
      });
      setSelectedBookId('');
      setSelectedUserId('');
      loadData();
      setActiveTab('return');
    } catch (err: any) {
      showToast({ type: 'error', title: 'Issuance Failed', message: err.message });
    } finally {
      setIsIssuing(false);
    }
  };

  const handleReturn = async (loanId: number) => {
    setIsReturningId(loanId);
    try {
      const res = await api.returnBook(loanId);
      showToast({
        type: 'success',
        title: 'Return Processed',
        message: res.message,
        undoLabel: 'Undo Return',
        onUndo: async () => {
          await api.undoLastAction();
          loadData();
        },
      });

      if (res.reservedStudentFulfilled) {
        showToast({
          type: 'info',
          title: 'Reservation Waitlist Fulfilled',
          message: `Book automatically allocated to waiting member: ${res.reservedStudentFulfilled}.`,
          duration: 7000,
        });
      }

      loadData();
    } catch (err: any) {
      showToast({ type: 'error', title: 'Return Failed', message: err.message });
    } finally {
      setIsReturningId(null);
    }
  };

  const selectedMember = members.find((m) => m.id === Number(selectedUserId));
  const selectedBook = books.find((b) => b.id === Number(selectedBookId));

  const filteredIssuedLoans = issuedLoans.filter((loan) => {
    const q = returnSearch.toLowerCase();
    return (
      loan.book_title?.toLowerCase().includes(q) ||
      loan.user_name?.toLowerCase().includes(q) ||
      loan.user_member_id?.toLowerCase().includes(q) ||
      loan.isbn?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 pb-16 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <ArrowLeftRight className="w-6 h-6 text-blue-600" />
            <span>Circulation Desk</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Issue books to members, manage loan terms, and process returns with automatic fine calculation.
          </p>
        </div>

        <button
          onClick={loadData}
          className="p-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-xl transition-colors shadow-xs"
          title="Refresh circulation records"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-2xl px-4 pt-2">
        <button
          onClick={() => setActiveTab('issue')}
          className={`py-3 px-6 font-bold text-xs border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'issue'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Issue Book</span>
        </button>
        <button
          onClick={() => setActiveTab('return')}
          className={`py-3 px-6 font-bold text-xs border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'return'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <RotateCcw className="w-4 h-4" />
          <span>Currently Issued & Returns ({issuedLoans.length})</span>
        </button>
      </div>

      {/* Issue Book Tab */}
      {activeTab === 'issue' && (
        <form onSubmit={handleIssue} className="bg-white p-6 md:p-8 rounded-b-2xl border border-slate-200/80 shadow-xs space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Step 1: Member Selection */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-blue-600" />
                <span>1. Select Library Member *</span>
              </label>

              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              >
                <option value="">-- Choose member --</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.member_id}) - Borrow Limit: {m.borrow_limit}
                  </option>
                ))}
              </select>

              {selectedMember && (
                <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl text-xs space-y-1">
                  <p className="font-bold text-blue-900">{selectedMember.name}</p>
                  <p className="text-slate-600 text-[11px]">Email: {selectedMember.email}</p>
                  <p className="text-slate-600 text-[11px]">Member ID: <span className="font-mono font-bold text-blue-700">{selectedMember.member_id}</span></p>
                  <p className="text-slate-600 text-[11px]">
                    Current Loans: <strong className="text-slate-800">{selectedMember.active_loans ?? 0}</strong> / {selectedMember.borrow_limit} allowed
                  </p>
                </div>
              )}
            </div>

            {/* Step 2: Book Selection */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <span>2. Select Book Title *</span>
              </label>

              <select
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              >
                <option value="">-- Choose book from collection --</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id} disabled={b.available_copies <= 0}>
                    {b.title} {b.available_copies > 0 ? `(${b.available_copies} available)` : '(Out of Stock)'}
                  </option>
                ))}
              </select>

              {selectedBook && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
                  <p className="font-bold text-slate-900">{selectedBook.title}</p>
                  <p className="text-slate-600 text-[11px]">Author: {selectedBook.author}</p>
                  <p className="text-slate-600 text-[11px]">Location: <span className="font-semibold text-slate-800">{selectedBook.shelf_location}</span></p>
                  <p className="text-[11px]">
                    Availability:{' '}
                    <span className={selectedBook.available_copies > 0 ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'}>
                      {selectedBook.available_copies} of {selectedBook.total_copies} copies ready
                    </span>
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Step 3: Loan Terms */}
          <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Loan Period:</span>
              <select
                value={loanDays}
                onChange={(e) => setLoanDays(Number(e.target.value))}
                className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-800 font-medium focus:ring-2 focus:ring-blue-600 focus:outline-none"
              >
                <option value={7}>7 Days (Short Loan)</option>
                <option value={14}>14 Days (Standard Academic Loan)</option>
                <option value={28}>28 Days (Faculty / Extended)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isIssuing || !selectedBookId || !selectedUserId || (selectedBook?.available_copies ?? 0) <= 0}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-600/20 transition-all flex items-center gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{isIssuing ? 'Issuing...' : 'Complete Book Issuance'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Return Tab: Currently Issued Books */}
      {activeTab === 'return' && (
        <div className="bg-white rounded-b-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          {/* Search Bar within table */}
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="relative max-w-sm w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={returnSearch}
                onChange={(e) => setReturnSearch(e.target.value)}
                placeholder="Search issued books by title, member, or ID..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <span className="text-xs font-medium text-slate-500">
              Showing <strong>{filteredIssuedLoans.length}</strong> checked-out books
            </span>
          </div>

          {filteredIssuedLoans.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-xs space-y-2">
              <CheckCircle className="w-10 h-10 mx-auto text-emerald-500 stroke-1" />
              <p className="font-bold text-sm text-slate-700">No books currently checked out</p>
              <p className="text-slate-400">All books are accounted for on library shelves.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-6">Book Title</th>
                    <th className="py-3 px-6">Borrower</th>
                    <th className="py-3 px-6">Issue Date</th>
                    <th className="py-3 px-6">Due Date</th>
                    <th className="py-3 px-6">Status</th>
                    <th className="py-3 px-6">Fine Accrued</th>
                    <th className="py-3 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredIssuedLoans.map((loan) => {
                    const isOverdue = loan.status === 'overdue' || (loan.fine_amount && loan.fine_amount > 0);
                    return (
                      <tr key={loan.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-6">
                          <p className="font-bold text-slate-900">{loan.book_title}</p>
                          <p className="text-[11px] text-slate-500">{loan.book_author || loan.isbn}</p>
                        </td>
                        <td className="py-3.5 px-6">
                          <p className="font-bold text-slate-800">{loan.user_name}</p>
                          <span className="text-[10px] font-mono text-slate-400">{loan.user_member_id}</span>
                        </td>
                        <td className="py-3.5 px-6 text-slate-500 font-mono">{loan.issue_date}</td>
                        <td className="py-3.5 px-6 font-mono font-medium text-slate-700">{loan.due_date}</td>
                        <td className="py-3.5 px-6">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isOverdue
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            }`}
                          >
                            {isOverdue ? 'Overdue' : 'On Loan'}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 font-mono">
                          {loan.fine_amount > 0 ? (
                            <span className="text-rose-600 font-bold">${loan.fine_amount.toFixed(2)}</span>
                          ) : (
                            <span className="text-slate-400">$0.00</span>
                          )}
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          <button
                            onClick={() => handleReturn(loan.id)}
                            disabled={isReturningId === loan.id}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-lg shadow-xs transition-colors"
                          >
                            {isReturningId === loan.id ? 'Returning...' : 'Process Return'}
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
      )}
    </div>
  );
};
