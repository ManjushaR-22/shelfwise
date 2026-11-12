/**
 * OverdueFinesPage.tsx
 * Professional overdue loan and fine payment management console.
 */

import React, { useState, useEffect } from 'react';
import { AlertCircle, DollarSign, CheckCircle2, Search, RefreshCw, CreditCard, Filter } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const OverdueFinesPage: React.FC = () => {
  const { showToast } = useToast();
  const [loans, setLoans] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unpaid' | 'paid'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const res = await api.getOverdueRecords();
      setLoans(res.overdueRecords || []);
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

  const handleMarkAsPaid = async (loanId: number, memberName: string) => {
    setProcessingId(loanId);
    try {
      const res = await api.payFine(loanId);
      showToast({
        type: 'success',
        title: 'Payment Recorded',
        message: `Fine marked as paid for ${memberName}.`,
      });
      loadData();
    } catch (err: any) {
      showToast({ type: 'error', title: 'Payment Error', message: err.message });
    } finally {
      setProcessingId(null);
    }
  };

  const totalOutstanding = loans
    .filter((l) => !l.fine_paid)
    .reduce((sum, l) => sum + (l.fine_amount || 0), 0);

  const totalCollected = loans
    .filter((l) => l.fine_paid)
    .reduce((sum, l) => sum + (l.fine_amount || 0), 0);

  const filteredLoans = loans.filter((loan) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      loan.book_title?.toLowerCase().includes(q) ||
      loan.user_name?.toLowerCase().includes(q) ||
      loan.user_member_id?.toLowerCase().includes(q);

    if (!matchesSearch) return false;
    if (statusFilter === 'unpaid') return !loan.fine_paid;
    if (statusFilter === 'paid') return loan.fine_paid;
    return true;
  });

  return (
    <div className="space-y-6 pb-16 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <AlertCircle className="w-6 h-6 text-rose-600" />
            <span>Overdue Books & Fines</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Monitor past-due library borrowings, calculated late penalties ($0.50/day), and record payments.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs">
            <span className="text-slate-500 font-medium">Outstanding Fines: </span>
            <span className="font-extrabold text-rose-700 font-mono">${totalOutstanding.toFixed(2)}</span>
          </div>

          <button
            onClick={loadData}
            className="p-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-xl transition-colors shadow-xs"
            title="Refresh records"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Overdue & Fines Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Search & Filter Bar */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative max-w-xs w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search member, ID, or title..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-700 font-medium focus:ring-2 focus:ring-blue-600 focus:outline-none"
              >
                <option value="all">All Records ({loans.length})</option>
                <option value="unpaid">Unpaid Fines Only</option>
                <option value="paid">Paid & Settled</option>
              </select>
            </div>
          </div>

          <span className="text-xs font-medium text-slate-500">
            Showing <strong className="text-slate-800">{filteredLoans.length}</strong> overdue records
          </span>
        </div>

        {/* Content Table or Empty State */}
        {isLoading ? (
          <div className="text-center py-20 text-slate-400 text-xs flex flex-col items-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
            <span>Loading overdue loans...</span>
          </div>
        ) : filteredLoans.length === 0 ? (
          <div className="p-16 text-center text-slate-500 space-y-2">
            <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500 stroke-1" />
            <p className="font-bold text-sm text-slate-800">No Overdue Records Found</p>
            <p className="text-xs text-slate-400">All borrowed titles are returned or in good standing.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-6">Member Details</th>
                  <th className="py-3 px-6">Book Title</th>
                  <th className="py-3 px-6">Due Date</th>
                  <th className="py-3 px-6">Overdue Duration</th>
                  <th className="py-3 px-6">Fine Amount</th>
                  <th className="py-3 px-6">Payment Status</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLoans.map((loan) => {
                  const overdueDays =
                    loan.days_overdue ||
                    Math.max(1, Math.ceil((Date.now() - new Date(loan.due_date).getTime()) / 86400000));
                  const isPaid = Boolean(loan.fine_paid);

                  return (
                    <tr key={loan.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-6">
                        <p className="font-bold text-slate-900">{loan.user_name}</p>
                        <p className="text-[11px] text-slate-500 font-mono">{loan.user_member_id}</p>
                      </td>
                      <td className="py-3.5 px-6">
                        <p className="font-bold text-slate-800">{loan.book_title}</p>
                        <p className="text-[11px] text-slate-500">{loan.book_author}</p>
                      </td>
                      <td className="py-3.5 px-6 font-mono text-slate-500">{loan.due_date}</td>
                      <td className="py-3.5 px-6">
                        <span className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 font-bold text-[10px]">
                          +{overdueDays} days overdue
                        </span>
                      </td>
                      <td className="py-3.5 px-6 font-mono font-bold text-sm">
                        <span className={isPaid ? 'text-slate-400 line-through' : 'text-rose-600'}>
                          ${Number(loan.fine_amount || 0).toFixed(2)}
                        </span>
                      </td>
                      <td className="py-3.5 px-6">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isPaid
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {isPaid ? 'Paid' : 'Unpaid'}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        {!isPaid && (
                          <button
                            onClick={() => handleMarkAsPaid(loan.id, loan.user_name)}
                            disabled={processingId === loan.id}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs rounded-lg shadow-xs transition-colors inline-flex items-center gap-1.5"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>{processingId === loan.id ? 'Recording...' : 'Mark as Paid'}</span>
                          </button>
                        )}
                        {isPaid && (
                          <span className="text-[11px] font-medium text-emerald-600 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Settled</span>
                          </span>
                        )}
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
