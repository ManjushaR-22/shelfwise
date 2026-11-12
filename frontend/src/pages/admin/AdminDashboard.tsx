/**
 * AdminDashboard.tsx
 * Professional, clean library administration overview for librarians.
 */

import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  ArrowLeftRight,
  AlertCircle,
  Clock,
  DollarSign,
  Plus,
  RefreshCw,
  TrendingUp,
  Layers,
  PieChart as PieIcon,
  CheckCircle2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { StatCard } from '../../components/common/StatCard';
import { BookModal } from '../../components/books/BookModal';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const AdminDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [reportData, setReportData] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [reports, cats] = await Promise.all([
        api.getReports(),
        api.getCategories(),
      ]);
      setReportData(reports);
      setCategories(cats);
    } catch (err: any) {
      showToast({ type: 'error', title: 'Error loading dashboard', message: err.message });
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

  const handleAddBook = async (bookData: any) => {
    try {
      await api.addBook(bookData, 1);
      showToast({
        type: 'success',
        title: 'Book Created Successfully',
        message: `"${bookData.title}" has been added to the catalog.`,
        onUndo: async () => {
          await api.undoLastAction();
          loadData();
        },
      });
      loadData();
    } catch (e: any) {
      showToast({ type: 'error', title: 'Failed to add book', message: e.message });
    }
  };

  const COLORS = ['#2563eb', '#0284c7', '#0d9488', '#16a34a', '#d97706', '#dc2626', '#7c3aed'];

  if (isLoading || !reportData) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
          <p className="text-xs font-semibold">Loading Library Dashboard...</p>
        </div>
      </div>
    );
  }

  const { kpis, popularBooks, monthlyActivity, categoryStats, recentTransactions } = reportData;

  const pieData = (categoryStats || []).map((cat: any) => ({
    name: cat.name,
    value: cat.count || 0,
  }));

  return (
    <div className="space-y-6 pb-12">
      {/* Top Welcome & Actions Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Library Administration Dashboard</h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Real-time overview of catalog inventory, active borrowings, reservations, and circulation.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsBookModalOpen(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-md shadow-blue-600/20 flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Book</span>
          </button>
          <button
            onClick={loadData}
            className="p-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-xl transition-colors shadow-xs"
            title="Refresh statistics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Stat Cards Grid - 7 Distinct Key Performance Units */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <StatCard
          title="Total Titles"
          value={kpis.totalTitles}
          subtitle="Distinct catalog titles"
          icon={BookOpen}
          color="blue"
        />
        <StatCard
          title="Total Copies"
          value={kpis.totalBooks}
          subtitle="Physical inventory"
          icon={Layers}
          color="indigo"
        />
        <StatCard
          title="Available Copies"
          value={kpis.availableBooks}
          subtitle="Ready on shelves"
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Currently Borrowed"
          value={kpis.currentlyIssued}
          subtitle="Checked out to members"
          icon={ArrowLeftRight}
          color="blue"
        />
        <StatCard
          title="Overdue Books"
          value={kpis.overdueBooks}
          subtitle="Past return deadline"
          icon={AlertCircle}
          color="rose"
        />
        <StatCard
          title="Reservations"
          value={kpis.pendingReservations}
          subtitle="Awaiting fulfillment"
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="Outstanding Fines"
          value={`$${Number(kpis.outstandingFines ?? kpis.totalFinesAccrued).toFixed(2)}`}
          subtitle="Uncollected penalties"
          icon={DollarSign}
          color="slate"
        />
      </div>

      {/* Charts Section: 3 Comprehensive Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Most Borrowed Books Bar Chart */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Most Borrowed Books</h3>
              <p className="text-[11px] text-slate-500">Academic titles with highest circulation demand</p>
            </div>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
              Circulation History
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={popularBooks} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="title"
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#fff', fontSize: 12 }}
                />
                <Bar dataKey="borrow_count" name="Times Borrowed" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Pie Chart */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-bold text-sm text-slate-900">Category Breakdown</h3>
              <PieIcon className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-[11px] text-slate-500 mb-2">Book distribution by academic subject</p>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((_: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#fff', fontSize: 12 }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 10, paddingTop: 6 }}
                  iconType="circle"
                  iconSize={8}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly Circulation Activity */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Monthly Circulation Activity</h3>
            <p className="text-[11px] text-slate-500">Monthly checkouts compared against returns</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span>Steady Circulation Trend</span>
          </div>
        </div>

        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyActivity} margin={{ top: 5, right: 15, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#fff', fontSize: 12 }}
              />
              <Line type="monotone" dataKey="borrows" name="Books Issued" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="returns" name="Books Returned" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Transactions Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 px-6 bg-slate-50/60 border-b border-slate-200/80 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Recent Circulation Transactions</h3>
            <p className="text-[11px] text-slate-500">Latest book checkout and return events</p>
          </div>
          <span className="text-[11px] font-medium text-slate-500">
            Showing last {recentTransactions?.length || 0} records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-6">Transaction ID</th>
                <th className="py-3 px-6">Member Name</th>
                <th className="py-3 px-6">Book Title</th>
                <th className="py-3 px-6">Issue Date</th>
                <th className="py-3 px-6">Due Date</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6 text-right">Fine</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentTransactions.map((tx: any) => (
                <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-6 font-mono text-slate-500">#{tx.id}</td>
                  <td className="py-3.5 px-6 font-bold text-slate-800">{tx.user_name}</td>
                  <td className="py-3.5 px-6 font-medium text-slate-700">{tx.book_title}</td>
                  <td className="py-3.5 px-6 text-slate-500 font-mono">{tx.issue_date}</td>
                  <td className="py-3.5 px-6 text-slate-500 font-mono">{tx.due_date}</td>
                  <td className="py-3.5 px-6">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        tx.status === 'returned'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : tx.status === 'overdue'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {tx.status === 'borrowed' ? 'Issued' : tx.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-right font-mono font-bold text-slate-700">
                    {tx.fine_amount > 0 ? (
                      <span className={tx.fine_paid ? 'text-slate-400 line-through' : 'text-rose-600'}>
                        ${tx.fine_amount.toFixed(2)} {tx.fine_paid ? '(Paid)' : ''}
                      </span>
                    ) : (
                      <span className="text-slate-400">$0.00</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Book Modal */}
      <BookModal
        isOpen={isBookModalOpen}
        categories={categories}
        onClose={() => setIsBookModalOpen(false)}
        onSave={handleAddBook}
      />
    </div>
  );
};
