import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarCheck, ListOrdered } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { formatINR, getLocalDateStr } from '../../utils/format';
import { formatTime12h } from '../../engine/availability';
import { StatusBadge } from '../../components/common/StatusBadge';

export const OverviewPage: React.FC = () => {
  const {
    tenantBookings,
    tenantQueue,
    tenantPayments,
    tenantStaff,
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

  const todayPayments = tenantPayments.filter(
    (p) => p.status === 'recorded' && p.receivedAt.startsWith(today),
  );
  const collectedTodayMinor = todayPayments.reduce((sum, p) => sum + p.amountMinor, 0);

  const getStaffName = (id: string | null) =>
    tenantStaff.find((s) => s.id === id)?.displayName ?? 'Any Staff';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Today’s Overview</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => navigate('/dashboard/queue')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <ListOrdered className="h-4 w-4 text-amber-600" />
            <span>+ Walk-in</span>
          </button>
          <button
            onClick={() => navigate('/dashboard/calendar')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          >
            <CalendarCheck className="h-4 w-4" />
            <span>Calendar</span>
          </button>
        </div>
      </div>

      {/* 4 Clean KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Bookings Today</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900">{todayBookings.length}</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Walk-in Queue</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900">{activeQueue.length}</div>
        </div>

        {can('payment.view') ? (
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Collected Today</div>
            <div className="mt-1.5 text-2xl font-bold text-emerald-700">
              {formatINR(collectedTodayMinor)}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">Completed</div>
            <div className="mt-1.5 text-2xl font-bold text-slate-900">
              {completedToday.length}
            </div>
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Cancelled / No-Show</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900">
            {cancelledOrNoShowToday.length}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Upcoming Today */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">Upcoming Today</h2>
            <button
              onClick={() => navigate('/dashboard/bookings')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              View all
            </button>
          </div>

          {upcomingToday.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No upcoming appointments remaining today.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {upcomingToday.map((bk) => (
                <div
                  key={bk.id}
                  onClick={() => navigate('/dashboard/calendar')}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50 cursor-pointer transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-bold text-slate-700 w-16 shrink-0">
                      {formatTime12h(bk.startTime)}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {bk.customerNameSnapshot}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {bk.services[0]?.serviceNameSnapshot} · {getStaffName(bk.primaryStaffId)}
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={bk.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Staff Availability */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Staff Today</h2>
          <div className="space-y-2.5">
            {tenantStaff.map((st) => {
              const inService = todayBookings.some(
                (b) => b.primaryStaffId === st.id && b.status === 'in_service',
              );
              return (
                <div
                  key={st.id}
                  className="flex items-center justify-between py-1.5 text-xs"
                >
                  <span className="font-medium text-slate-800">{st.displayName}</span>
                  <span
                    className={`font-semibold ${
                      !st.isActive
                        ? 'text-slate-400'
                        : inService
                          ? 'text-teal-700'
                          : 'text-emerald-600'
                    }`}
                  >
                    {!st.isActive ? 'Off' : inService ? 'In Chair' : 'Available'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
