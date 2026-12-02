import React from 'react';
import { BarChart3, TrendingUp, Scissors, Users } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { formatINR } from '../../utils/format';

export const ReportsPage: React.FC = () => {
  const { tenantBookings, tenantPayments, tenantStaff } = useDemoStore();

  const recordedPayments = tenantPayments.filter((p) => p.status === 'recorded');
  const totalCollectedMinor = recordedPayments.reduce((a, p) => a + p.amountMinor, 0);

  const totalBookedValueMinor = tenantBookings
    .filter((b) => b.status !== 'cancelled' && b.status !== 'no_show')
    .reduce(
      (a, b) => a + b.services.reduce((s, x) => s + x.priceMinorSnapshot, 0),
      0,
    );

  // Payment method split
  const methods = (['upi', 'cash', 'card', 'other'] as const).map((m) => {
    const sum = recordedPayments
      .filter((p) => p.method === m)
      .reduce((a, p) => a + p.amountMinor, 0);
    return { method: m.toUpperCase(), sum };
  });

  // Service popularity
  const serviceMap = new Map<string, { name: string; count: number; valueMinor: number }>();
  tenantBookings
    .filter((b) => b.status !== 'cancelled')
    .forEach((b) => {
      b.services.forEach((s) => {
        const cur = serviceMap.get(s.serviceNameSnapshot) ?? {
          name: s.serviceNameSnapshot,
          count: 0,
          valueMinor: 0,
        };
        cur.count += 1;
        cur.valueMinor += s.priceMinorSnapshot;
        serviceMap.set(s.serviceNameSnapshot, cur);
      });
    });
  const popularServices = Array.from(serviceMap.values()).sort((a, b) => b.count - a.count);
  const maxSvcCount = Math.max(1, ...popularServices.map((s) => s.count));

  // Staff count
  const staffStats = tenantStaff.map((st) => {
    const bks = tenantBookings.filter(
      (b) => b.primaryStaffId === st.id && b.status !== 'cancelled',
    );
    const completed = bks.filter((b) => b.status === 'completed').length;
    return {
      name: st.displayName,
      total: bks.length,
      completed,
      color: st.avatarColor,
    };
  });

  const cancelledCount = tenantBookings.filter((b) => b.status === 'cancelled').length;
  const noShowCount = tenantBookings.filter((b) => b.status === 'no_show').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          Business Reports
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Collected revenue is tracked separately from unpaid appointment value (PRD §4.12)
        </p>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500 font-medium">Payments Collected</div>
          <div className="mt-1.5 text-2xl font-extrabold text-emerald-700">
            {formatINR(totalCollectedMinor)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {recordedPayments.length} settled transactions
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500 font-medium">Total Appointment Value</div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900">
            {formatINR(totalBookedValueMinor)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Active & completed bookings</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500 font-medium">Total Bookings</div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900">
            {tenantBookings.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Online + Walk-ins + Phone</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500 font-medium">Cancellations & No-Shows</div>
          <div className="mt-1.5 text-2xl font-extrabold text-rose-600">
            {cancelledCount + noShowCount}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {cancelledCount} cancelled · {noShowCount} no-show
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Collections by Method */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
            <TrendingUp className="h-4 w-4 text-emerald-600" />
            Revenue Collected by Payment Method
          </h2>
          <div className="space-y-3">
            {methods.map((m) => {
              const pct =
                totalCollectedMinor > 0
                  ? Math.round((m.sum / totalCollectedMinor) * 100)
                  : 0;
              return (
                <div key={m.method} className="space-y-1 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-700">{m.method}</span>
                    <span className="text-slate-900">
                      {formatINR(m.sum)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-teal-700 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Service Popularity */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Scissors className="h-4 w-4 text-teal-700" />
            Service Popularity
          </h2>
          <div className="space-y-3">
            {popularServices.map((s) => (
              <div key={s.name} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-800">{s.name}</span>
                  <span className="text-slate-500">
                    {s.count} bookings · {formatINR(s.valueMinor)}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-sky-600"
                    style={{ width: `${Math.round((s.count / maxSvcCount) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Staff Appointment Count */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
          <Users className="h-4 w-4 text-indigo-600" />
          Staff Appointment Performance
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {staffStats.map((st) => (
            <div
              key={st.name}
              className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-bold text-slate-900">{st.name}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {st.completed} completed / {st.total} total
                </div>
              </div>
              <BarChart3 className="h-5 w-5 text-slate-400" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
