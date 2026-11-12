/**
 * ManageMembersPage.tsx
 * Complete Library Member Management with registration, editing, profile details, and loan history.
 */

import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  UserPlus,
  Edit2,
  Trash2,
  Eye,
  BookOpen,
  Calendar,
  AlertCircle,
  X,
  CheckCircle,
  Clock,
  RefreshCw,
  Mail,
  Shield,
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { User } from '../../types';

export const ManageMembersPage: React.FC = () => {
  const { showToast } = useToast();
  const [members, setMembers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Add / Edit Modal State
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<User | null>(null);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formMemberId, setFormMemberId] = useState('');
  const [formBorrowLimit, setFormBorrowLimit] = useState(3);
  const [isSaving, setIsSaving] = useState(false);

  // Profile Details Modal State
  const [selectedMemberDetails, setSelectedMemberDetails] = useState<any | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  const loadMembers = async () => {
    setIsLoading(true);
    try {
      const data = await api.getMembers();
      setMembers(data);
    } catch (e: any) {
      showToast({ type: 'error', title: 'Error', message: e.message });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
    const handleUpdate = () => loadMembers();
    window.addEventListener('shelfwise-data-updated', handleUpdate);
    return () => window.removeEventListener('shelfwise-data-updated', handleUpdate);
  }, []);

  const openAddModal = () => {
    setEditingMember(null);
    setFormName('');
    setFormEmail('');
    setFormMemberId(`STU-2026-${Math.floor(100 + Math.random() * 900)}`);
    setFormBorrowLimit(3);
    setIsMemberModalOpen(true);
  };

  const openEditModal = (member: User) => {
    setEditingMember(member);
    setFormName(member.name);
    setFormEmail(member.email);
    setFormMemberId(member.member_id);
    setFormBorrowLimit(member.borrow_limit);
    setIsMemberModalOpen(true);
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim()) {
      showToast({ type: 'warning', title: 'Missing Information', message: 'Name and email are required.' });
      return;
    }

    setIsSaving(true);
    try {
      if (editingMember) {
        await api.updateMember(editingMember.id, {
          name: formName.trim(),
          email: formEmail.trim(),
          borrow_limit: Number(formBorrowLimit),
        });
        showToast({
          type: 'success',
          title: 'Member Updated',
          message: `Profile details for ${formName} have been saved.`,
        });
      } else {
        await api.addMember({
          name: formName.trim(),
          email: formEmail.trim(),
          member_id: formMemberId.trim(),
          borrow_limit: Number(formBorrowLimit),
        });
        showToast({
          type: 'success',
          title: 'Member Registered',
          message: `New library account created for ${formName}.`,
        });
      }
      setIsMemberModalOpen(false);
      loadMembers();
    } catch (err: any) {
      showToast({ type: 'error', title: 'Save Failed', message: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteMember = async (member: User) => {
    if (!confirm(`Are you sure you want to remove ${member.name} (${member.member_id}) from the library records?`)) return;

    try {
      await api.deleteMember(member.id);
      showToast({
        type: 'success',
        title: 'Member Removed',
        message: `${member.name} has been removed.`,
      });
      loadMembers();
    } catch (err: any) {
      showToast({ type: 'error', title: 'Delete Failed', message: err.message });
    }
  };

  const handleViewProfile = async (memberId: number) => {
    setIsLoadingDetails(true);
    try {
      const details = await api.getMemberDetails(memberId);
      setSelectedMemberDetails(details);
    } catch (err: any) {
      showToast({ type: 'error', title: 'Error', message: err.message });
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const filteredMembers = members.filter((m) => {
    const q = searchQuery.toLowerCase();
    return (
      m.name?.toLowerCase().includes(q) ||
      m.email?.toLowerCase().includes(q) ||
      m.member_id?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 pb-16 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Users className="w-6 h-6 text-blue-600" />
            <span>Library Members</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Manage library student and faculty accounts, borrow limits, and borrowing history.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={openAddModal}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-md shadow-blue-600/20 flex items-center gap-1.5 transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Member</span>
          </button>
          <button
            onClick={loadMembers}
            className="p-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-xl transition-colors shadow-xs"
            title="Refresh members"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Members Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Search Bar */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, or Member ID..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <span className="text-xs font-medium text-slate-500">
            Total Members: <strong className="text-slate-800">{filteredMembers.length}</strong>
          </span>
        </div>

        {/* Content Table or Empty State */}
        {isLoading ? (
          <div className="text-center py-20 text-slate-400 text-xs flex flex-col items-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
            <span>Loading library members...</span>
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="p-16 text-center text-slate-500 space-y-2">
            <Users className="w-12 h-12 mx-auto text-slate-300 stroke-1" />
            <p className="font-bold text-sm text-slate-800">No Members Found</p>
            <p className="text-xs text-slate-400">Try adjusting your search criteria or register a new member.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-6">Member ID</th>
                  <th className="py-3 px-6">Full Name & Email</th>
                  <th className="py-3 px-6">Role</th>
                  <th className="py-3 px-6 text-center">Active Loans</th>
                  <th className="py-3 px-6 text-center">Borrow Quota</th>
                  <th className="py-3 px-6">Outstanding Fines</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMembers.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-6 font-mono font-bold text-slate-800">
                      {m.member_id}
                    </td>
                    <td className="py-3.5 px-6">
                      <p className="font-bold text-slate-900">{m.name}</p>
                      <p className="text-[11px] text-slate-500">{m.email}</p>
                    </td>
                    <td className="py-3.5 px-6">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 capitalize">
                        {m.role || 'Student'}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-center font-mono">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-md font-bold text-xs ${
                          (m.active_loans ?? 0) > 0
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {m.active_loans ?? 0}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-center font-mono font-semibold text-slate-700">
                      {m.borrow_limit} books
                    </td>
                    <td className="py-3.5 px-6 font-mono">
                      {(m.total_fines ?? 0) > 0 ? (
                        <span className="font-bold text-rose-600">${Number(m.total_fines).toFixed(2)}</span>
                      ) : (
                        <span className="text-slate-400">$0.00</span>
                      )}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleViewProfile(m.id)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Member Profile & Loans"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(m)}
                          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Edit Member"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteMember(m)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Member Modal */}
      {isMemberModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900">
                {editingMember ? 'Edit Member Profile' : 'Register New Member'}
              </h3>
              <button
                onClick={() => setIsMemberModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMember} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Alex Johnson"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="e.g. alex@university.edu"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Member ID</label>
                  <input
                    type="text"
                    disabled={Boolean(editingMember)}
                    value={formMemberId}
                    onChange={(e) => setFormMemberId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-blue-600 focus:outline-none bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Borrow Limit</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formBorrowLimit}
                    onChange={(e) => setFormBorrowLimit(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsMemberModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-xs transition-colors"
                >
                  {isSaving ? 'Saving...' : editingMember ? 'Save Changes' : 'Register Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Member Details / History Modal */}
      {selectedMemberDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-4 px-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">{selectedMemberDetails.user?.name}</h3>
                <p className="text-[11px] text-slate-500">
                  {selectedMemberDetails.user?.member_id} • {selectedMemberDetails.user?.email} • Quota: {selectedMemberDetails.user?.borrow_limit} books
                </p>
              </div>
              <button
                onClick={() => setSelectedMemberDetails(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-xs">
              {/* Active Loans Section */}
              <div>
                <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-blue-600" />
                  <span>Currently Borrowed Books ({selectedMemberDetails.activeLoans?.length || 0})</span>
                </h4>

                {selectedMemberDetails.activeLoans?.length === 0 ? (
                  <p className="text-slate-400 italic text-[11px] p-3 bg-slate-50 rounded-xl">
                    No books currently checked out.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                    {selectedMemberDetails.activeLoans.map((loan: any) => (
                      <div key={loan.id} className="p-3 bg-white flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900">{loan.book_title}</p>
                          <p className="text-slate-500 text-[11px]">Due Date: {loan.due_date}</p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            loan.status === 'overdue'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {loan.status === 'overdue' ? 'Overdue' : 'On Loan'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Borrowing History */}
              <div>
                <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-indigo-600" />
                  <span>Borrowing History</span>
                </h4>

                {selectedMemberDetails.history?.length === 0 ? (
                  <p className="text-slate-400 italic text-[11px] p-3 bg-slate-50 rounded-xl">
                    No past borrowing history recorded.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                    {selectedMemberDetails.history.map((record: any) => (
                      <div key={record.id} className="p-3 bg-white flex items-center justify-between">
                        <div>
                          <p className="font-medium text-slate-900">{record.book_title}</p>
                          <p className="text-slate-400 text-[10px] font-mono">
                            Issued: {record.issue_date} • Returned: {record.return_date || 'In circulation'}
                          </p>
                        </div>
                        <span className="font-mono text-slate-600 text-[11px]">
                          {record.fine_amount > 0 ? `$${record.fine_amount.toFixed(2)} fine` : 'No fine'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Active Reservations */}
              <div>
                <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span>Active Reservations ({selectedMemberDetails.reservations?.length || 0})</span>
                </h4>

                {selectedMemberDetails.reservations?.length === 0 ? (
                  <p className="text-slate-400 italic text-[11px] p-3 bg-slate-50 rounded-xl">
                    No active hold requests.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                    {selectedMemberDetails.reservations.map((res: any) => (
                      <div key={res.id} className="p-3 bg-white flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900">{res.book_title}</p>
                          <p className="text-slate-400 text-[10px] font-mono">Reserved: {res.reservation_date}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          Queue Position #{res.queue_position}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedMemberDetails(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs rounded-xl"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
