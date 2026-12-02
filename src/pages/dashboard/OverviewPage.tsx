import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  ListOrdered,
  CheckCircle2,
  XCircle,
  IndianRupee,
  Clock,
  ArrowRight,
  ExternalLink,
  UserCheck,
  AlertTriangle,
} from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { formatINR, getLocalDateStr } from '../../utils/format';
import { formatTime12h } from '../../engine/availability';
import { StatusBadge } from '../../components/common/StatusBadge';

export const OverviewPage: React.FC = () => {
  const {
    activeTenant,
    tenantBranches,
    tenantBookings,
    tenantQueue,
    tenantPayments,
    tenantStaff,
    tenantServices,
    can,
    state,
  } = useDemoStore();
  const navigate = useNavigate();

  const today = getLocalDateStr();
  const isStaffOnly = state.activeRole === 'staff';

  const visibleBookings = isStaffOnly
    ? tenantBookings.filter((b) => b.primaryStaffId === state.activeStaffActorId)
    : tenantBookings;

  const todayBookings = visibleBookings.filter((b) => b.date === today);
  const upcomingToday = todayBookings
    .filter((b) => ['confirmed', 'pending', 'checked_in', 'in_service'].includes(b.status))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const completedToday = todayBookings.filter((b) => b.status === 'completed');
  const cancelledOrNoShowToday = todayBookings.filter(
    (b) => b.status === 'cancelled' || b.status === 'no_show',
  );

  const activeQueue = tenantQueue.filter(
    (q) => q.queueDate === today && ['waiting', 'called', 'in_service'].includes(q.status),
  );

  // Payments collected today (distinct from total booking value per PRD §4.12)
  const todayPayments = tenantPayments.filter(
    (p) => p.status === 'recorded' && p.receivedAt.startsWith(today),
  );
  const collectedTodayMinor = todayPayments.reduce((sum, p) => sum + p.amountMinor, 0);

  const todayBillableValueMinor = todayBookings
    .filter((b) => b.status !== 'cancelled' && b.status !== 'no_show')
    .reduce(
      (sum, b) => sum + b.services.reduce((acc, s) => acc + s.priceMinorSnapshot, 0),
      0,
    );

  // Onboarding checklist status
  const checklist = [
    { label: 'Business profile & Kerala timezone configured', done: true },
    { label: `At least 1 active branch (${tenantBranches.length} active)`, done: tenantBranches.length > 0 },
    { label: `Service catalogue created (${tenantServices.filter((s) => s.isActive).length} services)`, done: tenantServices.some((s) => s.isActive) },
    { label: `Staff profiles & shifts set (${tenantStaff.filter((s) => s.isActive).length} active)`, done: tenantStaff.some((s) => s.isActive) },
    { label: 'Public booking link live', done: true },
  ];

  const getStaffName = (id: string | null) =>
    tenantStaff.find((s) => s.id === id)?.displayName ?? 'Any Staff';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Today’s Overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {activeTenant.name} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate('/dashboard/queue')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-amber-600 transition"
          >
            <ListOrdered className="h-4 w-4" />
            <span>+ Add Walk-in</span>
          </button>
          <button
            onClick={() => navigate('/dashboard/calendar')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-teal-800 transition"
          >
            <CalendarCheck className="h-4 w-4" />
            <span>Open Calendar</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Today’s Bookings</span>
            <CalendarCheck className="h-4 w-4 text-teal-700" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {todayBookings.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {upcomingToday.length} upcoming · {completedToday.length} completed
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Live Walk-in Queue</span>
            <ListOrdered className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {activeQueue.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {activeQueue.filter((q) => q.status === 'waiting').length} waiting ·{' '}
            {activeQueue.filter((q) => q.status === 'called').length} called
          </div>
        </div>

        {can('payment.view') ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Collected Today</span>
              <IndianRupee className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-emerald-700">
              {formatINR(collectedTodayMinor)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              Booked value: {formatINR(todayBillableValueMinor)}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Completed Today</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-slate-900">
              {completedToday.length}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">Assigned to you</div>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Cancelled / No-Show</span>
            <XCircle className="h-4 w-4 text-rose-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {cancelledOrNoShowToday.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">Today across branches</div>
        </div>
      </div>

      {/* Main Two-Column Section */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Upcoming Appointments */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock className="h-4 w-4 text-teal-700" />
              Upcoming & Active Appointments Today
            </h2>
            <button
              onClick={() => navigate('/dashboard/bookings')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {upcomingToday.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No upcoming appointments remaining today. Try triggering a simulated online booking from Demo Controls!
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {upcomingToday.map((bk) => (
                <div
                  key={bk.id}
                  onClick={() => navigate('/dashboard/calendar')}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3.5 hover:bg-slate-50 cursor-pointer transition"
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-center shrink-0">
                      <div className="text-xs font-bold text-slate-900">
                        {formatTime12h(bk.startTime)}
                      </div>
                      <div className="text-[10px] text-slate-500">{bk.bookingReference}</div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {bk.customerNameSnapshot}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                            bk.source === 'online'
                              ? 'bg-sky-50 text-sky-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {bk.source.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {bk.services[0]?.serviceNameSnapshot} · Staff:{' '}
                        <strong className="text-slate-700">{getStaffName(bk.primaryStaffId)}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <span className="text-xs font-bold text-slate-800">
                      {formatINR(bk.services.reduce((a, s) => a + s.priceMinorSnapshot, 0))}
                    </span>
                    <StatusBadge status={bk.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Staff Availability + Setup Checklist */}
        <div className="space-y-5">
          {/* Staff Status */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3.5">
              <UserCheck className="h-4 w-4 text-teal-700" />
              Staff Availability Today
            </h2>
            <div className="space-y-2.5">
              {tenantStaff.map((st) => {
                const inService = todayBookings.some(
                  (b) => b.primaryStaffId === st.id && b.status === 'in_service',
                );
                const todayCount = todayBookings.filter(
                  (b) =>
                    b.primaryStaffId === st.id &&
                    b.status !== 'cancelled' &&
                    b.status !== 'no_show',
                ).length;

                return (
                  <div
                    key={st.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className="h-7 w-7 rounded-full text-white flex items-center justify-center text-[11px] font-bold"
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
                        <div className="text-[11px] text-slate-500">
                          {todayCount} appointment{todayCount === 1 ? '' : 's'}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        !st.isActive
                          ? 'bg-slate-200 text-slate-600'
                          : inService
                            ? 'bg-teal-100 text-teal-800'
                            : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {!st.isActive ? 'Inactive' : inService ? 'In Service' : 'Available'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Setup Checklist */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900">Onboarding Checklist</h2>
              <span className="text-[11px] font-bold text-emerald-700">100% Ready</span>
            </div>
            <ul className="space-y-2 text-xs">
              {checklist.map((c) => (
                <li key={c.label} className="flex items-start gap-2 text-slate-700">
                  {c.done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  )}
                  <span>{c.label}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => navigate(`/book/${activeTenant.slug}`)}
              className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100 transition"
            >
              <span>Share Public Booking Link</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
