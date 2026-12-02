import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  AlertCircle,
  Clock,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { formatTime12h } from '../../engine/availability';
import { Booking, BookingSource, BookingStatus } from '../../types/domain';
import { addDays, formatDateFriendly, formatINR, getLocalDateStr } from '../../utils/format';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';

export const CalendarPage: React.FC = () => {
  const {
    activeTenant,
    tenantBranches,
    tenantServices,
    tenantStaff,
    tenantBookings,
    createBooking,
    updateBookingStatus,
    rescheduleBooking,
    can,
    state,
  } = useDemoStore();

  const [viewMode, setViewMode] = useState<'day' | 'week'>('day');
  const [selectedDate, setSelectedDate] = useState(getLocalDateStr());
  const [branchFilter, setBranchFilter] = useState<string>('all');
  const [staffFilter, setStaffFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Detail modal
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [rescheduleStaff, setRescheduleStaff] = useState('');
  const [rescheduleError, setRescheduleError] = useState('');

  // New Booking modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newBranchId, setNewBranchId] = useState(tenantBranches[0]?.id ?? '');
  const [newServiceId, setNewServiceId] = useState(tenantServices[0]?.id ?? '');
  const [newStaffId, setNewStaffId] = useState<string>('any');
  const [newDate, setNewDate] = useState(getLocalDateStr());
  const [newTime, setNewTime] = useState('15:00');
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newSource, setNewSource] = useState<BookingSource>('phone');
  const [createError, setCreateError] = useState('');

  const isStaffOnly = state.activeRole === 'staff';

  const weekDates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(selectedDate, i)),
    [selectedDate],
  );

  const filteredBookings = useMemo(() => {
    return tenantBookings.filter((b) => {
      if (isStaffOnly && b.primaryStaffId !== state.activeStaffActorId) return false;
      if (branchFilter !== 'all' && b.branchId !== branchFilter) return false;
      if (staffFilter !== 'all' && b.primaryStaffId !== staffFilter) return false;
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      return true;
    });
  }, [tenantBookings, branchFilter, staffFilter, statusFilter, isStaffOnly, state.activeStaffActorId]);

  const dayBookings = useMemo(
    () =>
      filteredBookings
        .filter((b) => b.date === selectedDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [filteredBookings, selectedDate],
  );

  const getStaffName = (id: string | null) =>
    tenantStaff.find((s) => s.id === id)?.displayName ?? 'Unassigned';

  const openDetail = (bk: Booking) => {
    setActiveBooking(bk);
    setRescheduleDate(bk.date);
    setRescheduleTime(bk.startTime);
    setRescheduleStaff(bk.primaryStaffId ?? '');
    setRescheduleError('');
    setCancelReason('');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    const res = createBooking({
      tenantId: activeTenant.id,
      branchId: newBranchId || tenantBranches[0]?.id,
      serviceId: newServiceId || tenantServices[0]?.id,
      staffId: newStaffId,
      date: newDate,
      startTime: newTime,
      customerName: newCustName,
      customerPhone: newCustPhone,
      source: newSource,
    });
    if (!res.ok) {
      setCreateError(res.error || 'Could not create booking');
      return;
    }
    setCreateOpen(false);
    setNewCustName('');
    setNewCustPhone('');
  };

  const handleReschedule = () => {
    if (!activeBooking) return;
    setRescheduleError('');
    const res = rescheduleBooking({
      bookingId: activeBooking.id,
      date: rescheduleDate,
      startTime: rescheduleTime,
      staffId: rescheduleStaff || undefined,
    });
    if (!res.ok) {
      setRescheduleError(res.error || 'Conflict detected');
      return;
    }
    setActiveBooking(null);
  };

  const currentBookingFromState = activeBooking
    ? tenantBookings.find((b) => b.id === activeBooking.id) ?? activeBooking
    : null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Appointment Calendar
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Conflict-protected schedule across online bookings and walk-ins
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-xs font-semibold">
            <button
              onClick={() => setViewMode('day')}
              className={`rounded-lg px-3 py-1.5 ${
                viewMode === 'day' ? 'bg-slate-900 text-white' : 'text-slate-600'
              }`}
            >
              Day
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`rounded-lg px-3 py-1.5 ${
                viewMode === 'week' ? 'bg-slate-900 text-white' : 'text-slate-600'
              }`}
            >
              Week
            </button>
          </div>

          {can('booking.manage') && (
            <button
              onClick={() => {
                setCreateError('');
                setCreateOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" />
              <span>New Booking</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters & Date Navigation */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedDate(addDays(selectedDate, viewMode === 'day' ? -1 : -7))}
            className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setSelectedDate(getLocalDateStr())}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
          >
            Today
          </button>
          <button
            onClick={() => setSelectedDate(addDays(selectedDate, viewMode === 'day' ? 1 : 7))}
            className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <span className="ml-2 text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <CalendarIcon className="h-4 w-4 text-teal-700" />
            {formatDateFriendly(selectedDate)}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium"
          >
            <option value="all">All Branches</option>
            {tenantBranches.map((br) => (
              <option key={br.id} value={br.id}>
                {br.name}
              </option>
            ))}
          </select>

          {!isStaffOnly && (
            <select
              value={staffFilter}
              onChange={(e) => setStaffFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium"
            >
              <option value="all">All Staff</option>
              {tenantStaff.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.displayName}
                </option>
              ))}
            </select>
          )}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium"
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
      </div>

      {/* Day View — Grouped by Staff Columns */}
      {viewMode === 'day' ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {tenantStaff
            .filter((st) => (staffFilter === 'all' ? true : st.id === staffFilter))
            .filter((st) => (isStaffOnly ? st.id === state.activeStaffActorId : true))
            .filter((st) =>
              branchFilter === 'all' ? true : st.branchIds.includes(branchFilter),
            )
            .map((st) => {
              const staffBookings = dayBookings.filter((b) => b.primaryStaffId === st.id);
              return (
                <div
                  key={st.id}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col"
                >
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/70">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="h-8 w-8 rounded-full text-white flex items-center justify-center text-xs font-bold"
                        style={{ backgroundColor: st.avatarColor }}
                      >
                        {st.displayName
                          .split(' ')
                          .map((x) => x[0])
                          .join('')
                          .slice(0, 2)}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">{st.displayName}</div>
                        <div className="text-[11px] text-slate-500">{st.roleTitle}</div>
                      </div>
                    </div>
                    <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                      {staffBookings.length}
                    </span>
                  </div>

                  <div className="p-3 space-y-2.5 flex-1 min-h-[220px]">
                    {staffBookings.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400 py-8">
                        No bookings on this date
                      </div>
                    ) : (
                      staffBookings.map((bk) => (
                        <button
                          key={bk.id}
                          onClick={() => openDetail(bk)}
                          className={`w-full text-left rounded-xl border p-3 transition hover:shadow-xs ${
                            bk.source === 'online'
                              ? 'border-sky-200 bg-sky-50/50'
                              : bk.source === 'walk_in'
                                ? 'border-amber-200 bg-amber-50/50'
                                : 'border-slate-200 bg-slate-50/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-900">
                              <Clock className="h-3 w-3 text-slate-500" />
                              {formatTime12h(bk.startTime)} – {formatTime12h(bk.endTime)}
                            </span>
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                              {bk.source.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="mt-1.5 text-sm font-bold text-slate-900">
                            {bk.customerNameSnapshot}
                          </div>
                          <div className="text-xs text-slate-600 truncate">
                            {bk.services[0]?.serviceNameSnapshot}
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <StatusBadge status={bk.status} />
                            <span className="text-xs font-bold text-slate-800">
                              {formatINR(
                                bk.services.reduce((a, s) => a + s.priceMinorSnapshot, 0),
                              )}
                            </span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      ) : (
        /* Week View */
        <div className="grid gap-3 md:grid-cols-7">
          {weekDates.map((d) => {
            const items = filteredBookings
              .filter((b) => b.date === d)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));
            return (
              <div
                key={d}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col"
              >
                <div
                  className={`px-3 py-2.5 border-b text-xs font-bold ${
                    d === getLocalDateStr()
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-slate-50 text-slate-800 border-slate-100'
                  }`}
                >
                  {formatDateFriendly(d).split(',').slice(0, 2).join(',')}
                </div>
                <div className="p-2 space-y-2 min-h-[160px]">
                  {items.length === 0 ? (
                    <div className="text-[11px] text-slate-400 text-center py-6">No bookings</div>
                  ) : (
                    items.map((bk) => (
                      <button
                        key={bk.id}
                        onClick={() => openDetail(bk)}
                        className="w-full text-left rounded-lg border border-slate-200 bg-slate-50/70 p-2 hover:border-teal-500 transition"
                      >
                        <div className="text-[11px] font-bold text-teal-800">
                          {formatTime12h(bk.startTime)}
                        </div>
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {bk.customerNameSnapshot}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {getStaffName(bk.primaryStaffId)}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Booking Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Appointment"
        subtitle="Server-style overlap & shift conflict checks run automatically"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-3.5 text-xs">
          {createError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{createError}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Branch</label>
              <select
                value={newBranchId}
                onChange={(e) => setNewBranchId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2"
              >
                {tenantBranches.map((br) => (
                  <option key={br.id} value={br.id}>
                    {br.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Source</label>
              <select
                value={newSource}
                onChange={(e) => setNewSource(e.target.value as BookingSource)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2"
              >
                <option value="phone">Phone Call</option>
                <option value="staff">Staff / Counter</option>
                <option value="online">Online</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Service</label>
            <select
              value={newServiceId}
              onChange={(e) => setNewServiceId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-2"
            >
              {tenantServices
                .filter((s) => s.isActive)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.durationMinutes}m · {formatINR(s.priceMinor)})
                  </option>
                ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Staff</label>
              <select
                value={newStaffId}
                onChange={(e) => setNewStaffId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2 py-2"
              >
                <option value="any">Any available</option>
                {tenantStaff
                  .filter((s) => s.isActive)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.displayName}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Date</label>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Start Time</label>
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Customer Name *</label>
              <input
                required
                value={newCustName}
                onChange={(e) => setNewCustName(e.target.value)}
                placeholder="Full name"
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Phone *</label>
              <input
                required
                value={newCustPhone}
                onChange={(e) => setNewCustPhone(e.target.value)}
                placeholder="10-digit mobile"
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-4 py-2 font-bold text-white hover:bg-teal-800"
            >
              Save Booking
            </button>
          </div>
        </form>
      </Modal>

      {/* Booking Detail & Reschedule Modal */}
      <Modal
        open={Boolean(currentBookingFromState)}
        onClose={() => setActiveBooking(null)}
        title={
          currentBookingFromState
            ? `Booking ${currentBookingFromState.bookingReference}`
            : 'Booking'
        }
        subtitle={
          currentBookingFromState
            ? `${currentBookingFromState.customerNameSnapshot} · ${currentBookingFromState.customerPhoneSnapshot}`
            : ''
        }
      >
        {currentBookingFromState && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-sm">
                  {currentBookingFromState.services[0]?.serviceNameSnapshot}
                </span>
                <StatusBadge status={currentBookingFromState.status} />
              </div>
              <div className="text-slate-600">
                {formatDateFriendly(currentBookingFromState.date)} ·{' '}
                {formatTime12h(currentBookingFromState.startTime)} –{' '}
                {formatTime12h(currentBookingFromState.endTime)} · Staff:{' '}
                <strong>{getStaffName(currentBookingFromState.primaryStaffId)}</strong>
              </div>
            </div>

            {/* Quick Status Actions */}
            <div>
              <p className="font-bold text-slate-700 mb-2">Update Status</p>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['checked_in', 'Check In'],
                    ['in_service', 'Start Service'],
                    ['completed', 'Mark Completed'],
                    ['no_show', 'No Show'],
                  ] as [BookingStatus, string][]
                ).map(([st, lbl]) => (
                  <button
                    key={st}
                    onClick={() => updateBookingStatus(currentBookingFromState.id, st)}
                    className={`rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                      currentBookingFromState.status === st
                        ? 'border-teal-700 bg-teal-700 text-white'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {/* Reschedule Section */}
            {can('booking.manage') && (
              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <p className="font-bold text-slate-700">Reschedule (Conflict-Checked)</p>
                {rescheduleError && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-rose-800">
                    {rescheduleError}
                  </div>
                )}
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="date"
                    value={rescheduleDate}
                    onChange={(e) => setRescheduleDate(e.target.value)}
                    className="rounded-lg border border-slate-300 px-2 py-1.5"
                  />
                  <input
                    type="time"
                    value={rescheduleTime}
                    onChange={(e) => setRescheduleTime(e.target.value)}
                    className="rounded-lg border border-slate-300 px-2 py-1.5"
                  />
                  <select
                    value={rescheduleStaff}
                    onChange={(e) => setRescheduleStaff(e.target.value)}
                    className="rounded-lg border border-slate-300 px-2 py-1.5"
                  >
                    {tenantStaff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.displayName}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleReschedule}
                  className="rounded-lg bg-slate-900 px-3.5 py-2 font-semibold text-white hover:bg-slate-800"
                >
                  Save New Time
                </button>
              </div>
            )}

            {/* Cancel with Reason */}
            {can('booking.manage') && currentBookingFromState.status !== 'cancelled' && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <p className="font-bold text-rose-700">Cancel Appointment</p>
                <div className="flex gap-2">
                  <input
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="Cancellation reason (optional)"
                    className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5"
                  />
                  <button
                    onClick={() => {
                      updateBookingStatus(
                        currentBookingFromState.id,
                        'cancelled',
                        cancelReason || 'Cancelled at counter',
                      );
                      setActiveBooking(null);
                    }}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-700"
                  >
                    Cancel Booking
                  </button>
                </div>
              </div>
            )}

            {/* Status History */}
            <div className="pt-3 border-t border-slate-100">
              <p className="font-bold text-slate-700 mb-1.5">Audit & Status History</p>
              <div className="space-y-1 max-h-28 overflow-y-auto text-[11px] text-slate-500">
                {currentBookingFromState.history.map((h) => (
                  <div key={h.id}>
                    <strong className="text-slate-700">{h.toStatus}</strong> by {h.changedBy}{' '}
                    {h.reason ? `— ${h.reason}` : ''}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
