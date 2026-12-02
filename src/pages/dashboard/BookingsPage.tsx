import React, { useMemo, useState } from 'react';
import { Search, History } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { formatDateFriendly, formatINR } from '../../utils/format';
import { formatTime12h } from '../../engine/availability';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { Booking } from '../../types/domain';

export const BookingsPage: React.FC = () => {
  const { tenantBookings, tenantStaff, tenantBranches, updateBookingStatus, state } =
    useDemoStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [historyModal, setHistoryModal] = useState<Booking | null>(null);

  const isStaffOnly = state.activeRole === 'staff';

  const filtered = useMemo(() => {
    return tenantBookings
      .filter((b) => (isStaffOnly ? b.primaryStaffId === state.activeStaffActorId : true))
      .filter((b) => (statusFilter === 'all' ? true : b.status === statusFilter))
      .filter((b) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          b.bookingReference.toLowerCase().includes(q) ||
          b.customerNameSnapshot.toLowerCase().includes(q) ||
          b.customerPhoneSnapshot.includes(q)
        );
      });
  }, [tenantBookings, search, statusFilter, isStaffOnly, state.activeStaffActorId]);

  const staffName = (id: string | null) =>
    tenantStaff.find((s) => s.id === id)?.displayName ?? '—';
  const branchName = (id: string) =>
    tenantBranches.find((b) => b.id === id)?.name ?? '—';

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">All Bookings</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Searchable booking ledger with snapshot pricing and full status audit trail
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ref (CHR-1041), customer name, or mobile..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
        >
          <option value="all">All Statuses</option>
          {['confirmed', 'checked_in', 'in_service', 'completed', 'cancelled', 'no_show'].map(
            (st) => (
              <option key={st} value={st}>
                {st.replace('_', ' ')}
              </option>
            ),
          )}
        </select>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
            <tr>
              <th className="px-4 py-3">Ref & Source</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Service & Staff</th>
              <th className="px-4 py-3">Date & Time</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((bk) => (
              <tr key={bk.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <div className="font-mono font-bold text-slate-900">{bk.bookingReference}</div>
                  <span className="text-[10px] uppercase font-semibold text-slate-500">
                    {bk.source.replace('_', ' ')} · {branchName(bk.branchId)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-900">{bk.customerNameSnapshot}</div>
                  <div className="text-slate-500">{bk.customerPhoneSnapshot}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-slate-800">
                    {bk.services[0]?.serviceNameSnapshot}
                  </div>
                  <div className="text-slate-500">{staffName(bk.primaryStaffId)}</div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="font-medium text-slate-900">{formatDateFriendly(bk.date)}</div>
                  <div className="text-slate-500">{formatTime12h(bk.startTime)}</div>
                </td>
                <td className="px-4 py-3 font-bold text-slate-900">
                  {formatINR(bk.services.reduce((a, s) => a + s.priceMinorSnapshot, 0))}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={bk.status} />
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                  {bk.status === 'confirmed' && (
                    <button
                      onClick={() => updateBookingStatus(bk.id, 'checked_in')}
                      className="rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      Check In
                    </button>
                  )}
                  {(bk.status === 'checked_in' || bk.status === 'in_service') && (
                    <button
                      onClick={() => updateBookingStatus(bk.id, 'completed')}
                      className="rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      Complete
                    </button>
                  )}
                  <button
                    onClick={() => setHistoryModal(bk)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <History className="h-3 w-3" /> Log
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(historyModal)}
        onClose={() => setHistoryModal(null)}
        title={`Status Timeline · ${historyModal?.bookingReference ?? ''}`}
      >
        {historyModal && (
          <div className="space-y-3 text-xs">
            {historyModal.history.map((h) => (
              <div
                key={h.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-start justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-slate-900 uppercase">
                    {h.fromStatus ? `${h.fromStatus} → ${h.toStatus}` : h.toStatus}
                  </div>
                  <div className="text-slate-500 mt-0.5">
                    By {h.changedBy} {h.reason ? `· ${h.reason}` : ''}
                  </div>
                </div>
                <span className="text-[11px] text-slate-400">
                  {new Date(h.changedAt).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};
