/**
 * ReportsPage.tsx
 * In-depth analytical reports, circulation trends, member activity, and CSV export.
 */

import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  Download,
  Users,
  BookOpen,
  Calendar,
  RefreshCw,
  FileSpreadsheet,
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
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const ReportsPage: React.FC = () => {
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const res = await api.getReports();
      setData(res);
    } catch (e: any) {
      showToast({ type: 'error', title: 'Error', message: e.message });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const COLORS = ['#2563eb', '#0284c7', '#0d9488', '#16a34a', '#d97706', '#dc2626', '#7c3aed'];

  const exportToCSV = () => {
    if (!data) return;

    try {
      let csvContent = 'data:text/csv;charset=utf-8,';

      // Section 1: KPI Summary
      csvContent += '--- SHELFWISE LIBRARY INVENTORY & CIRCULATION REPORT ---\n';
      csvContent += `Generated On,${new Date().toLocaleString()}\n\n`;
      csvContent += 'METRIC,VALUE\n';
      csvContent += `Total Titles,${data.kpis?.totalTitles || 0}\n`;
      csvContent += `Total Physical Copies,${data.kpis?.totalBooks || 0}\n`;
      csvContent += `Available on Shelf,${data.kpis?.availableBooks || 0}\n`;
      csvContent += `Currently Borrowed,${data.kpis?.currentlyIssued || 0}\n`;
      csvContent += `Overdue Loans,${data.kpis?.overdueBooks || 0}\n`;
      csvContent += `Pending Reservations,${data.kpis?.pendingReservations || 0}\n`;
      csvContent += `Outstanding Fines ($),${Number(data.kpis?.outstandingFines ?? data.kpis?.totalFinesAccrued ?? 0).toFixed(2)}\n\n`;

      // Section 2: Most Borrowed Books
      csvContent += '--- MOST BORROWED BOOKS ---\n';
      csvContent += 'Rank,Title,Author,Times Borrowed\n';
      (data.popularBooks || []).forEach((b: any, idx: number) => {
        csvContent += `${idx + 1},"${(b.title || '').replace(/"/g, '""')}","${(b.author || '').replace(/"/g, '""')}",${b.borrow_count || 0}\n`;
      });
      csvContent += '\n';

      // Section 3: Most Active Members
      csvContent += '--- MOST ACTIVE MEMBERS ---\n';
      csvContent += 'Member Name,Member ID,Email,Books Borrowed\n';
      (data.activeMembers || []).forEach((m: any) => {
        csvContent += `"${(m.name || '').replace(/"/g, '""')}",${m.member_id || ''},${m.email || ''},${m.borrow_count || 0}\n`;
      });
      csvContent += '\n';

      // Section 4: Category Distribution
      csvContent += '--- CATEGORY BREAKDOWN ---\n';
      csvContent += 'Category,Total Titles\n';
      (data.categoryStats || []).forEach((c: any) => {
        csvContent += `"${(c.name || '').replace(/"/g, '""')}",${c.count || 0}\n`;
      });

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `shelfwise_circulation_report_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      showToast({
        type: 'success',
        title: 'Report Downloaded',
        message: 'Circulation summary exported to CSV successfully.',
      });
    } catch (err: any) {
      showToast({ type: 'error', title: 'Export Failed', message: err.message });
    }
  };

  if (isLoading || !data) {
    return (
      <div className="text-center py-24 text-slate-400 text-xs flex flex-col items-center gap-2">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
        <span>Generating circulation analytics & report summaries...</span>
      </div>
    );
  }

  const { kpis, popularBooks, monthlyActivity, categoryStats, activeMembers } = data;

  const pieData = (categoryStats || []).map((cat: any) => ({
    name: cat.name,
    value: cat.count || 0,
  }));

  return (
    <div className="space-y-8 pb-16 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            <span>Circulation & Inventory Reports</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Analytical insights into library circulation, patron borrowing behavior, and collection distribution.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={exportToCSV}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center gap-2 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export to CSV</span>
          </button>
          <button
            onClick={loadData}
            className="p-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-xl transition-colors shadow-xs"
            title="Refresh analytics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Most Borrowed Books */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">Most Borrowed Titles</h3>
            <span className="text-[11px] text-slate-500 font-medium">Ranked by borrow frequency</span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={popularBooks} margin={{ top: 10, right: 10, left: -20, bottom: 35 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="title" tick={{ fontSize: 9, fill: '#64748b' }} angle={-15} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: 8, color: '#fff', fontSize: 12 }} />
                <Bar dataKey="borrow_count" name="Times Borrowed" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">Collection Subject Breakdown</h3>
            <span className="text-[11px] text-slate-500 font-medium">Academic titles by subject</span>
          </div>

          <div className="h-64">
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
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: 8, color: '#fff', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 10, paddingTop: 6 }} iconType="circle" iconSize={8} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly Circulation Trend Line Chart */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Circulation Trend Over Time</h3>
            <p className="text-[11px] text-slate-500">Monthly checkouts vs return volume</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
            <TrendingUp className="w-4 h-4" />
            <span>Circulation Health: High</span>
          </div>
        </div>

        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyActivity} margin={{ top: 5, right: 15, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: 8, color: '#fff', fontSize: 12 }} />
              <Line type="monotone" dataKey="borrows" name="Borrowed" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="returns" name="Returned" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Active Members Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 px-6 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            <h3 className="font-bold text-sm text-slate-900">Top Active Members (Circulation Leaders)</h3>
          </div>
          <span className="text-[11px] text-slate-500">Students and patrons with highest borrowing volume</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-6">Rank</th>
                <th className="py-3 px-6">Member Name</th>
                <th className="py-3 px-6">Member ID</th>
                <th className="py-3 px-6">Email</th>
                <th className="py-3 px-6 text-right">Total Borrowings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(activeMembers || []).map((m: any, idx: number) => (
                <tr key={m.member_id || idx} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-6 font-mono font-bold text-slate-500">#{idx + 1}</td>
                  <td className="py-3.5 px-6 font-bold text-slate-900">{m.name}</td>
                  <td className="py-3.5 px-6 font-mono text-slate-500">{m.member_id}</td>
                  <td className="py-3.5 px-6 text-slate-500">{m.email}</td>
                  <td className="py-3.5 px-6 text-right font-mono font-bold text-blue-600">
                    {m.borrow_count} books
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
