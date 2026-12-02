import React from 'react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { formatINR } from '../../utils/format';

export const ReportsPage: React.FC = () => {
  const { tenantBookings, tenantPayments, tenantStaff } = useDemoStore();

  const recordedPayments = tenantPayments.filter((p) => p.status === 'recorded');
  const totalCollectedMinor = recordedPayments.reduce((a, p) => a + p.amountMinor, 0);

  const totalBookedValueMinor = tenantBookings
    .filter((b) => b.status !== 'cancelled' && b.status !== 'no_show')
    .reduce((a, b) => a + b.services.reduce((s, x) => s + x.priceMinorSnapshot, 0), 0);

  const methods = (['upi', 'cash', 'card', 'other'] as const).map((m) => ({
    method: m.toUpperCase(),
    sum: recordedPayments
      .filter((p) => p.method === m)
      .reduce((a, p) => a + p.amountMinor, 0),
  }));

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

  const staffStats = tenantStaff.map((st) => {
    const bks = tenantBookings.filter(
      (b) => b.primaryStaffId === st.id && b.status !== 'cancelled',
    );
    return {
      name: st.displayName,
      total: bks.length,
      completed: bks.filter((b) => b.status === 'completed').length,
    };
  });

  const cancelledOrNoShow = tenantBookings.filter(
    (b) => b.status === 'cancelled' || b.status === 'no_show',
  ).length;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-900">Reports</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Collected Revenue</div>
          <div className="mt-1 text-2xl font-bold text-emerald-700">
            {formatINR(totalCollectedMinor)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Booked Value</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {formatINR(totalBookedValueMinor)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Total Bookings</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{tenantBookings.length}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Cancelled / No-Show</div>
          <div className="mt-1 text-2xl font-bold text-rose-600">{cancelledOrNoShow}</div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Collections by Method</h2>
          {methods.map((m) => {
            const pct =
              totalCollectedMinor > 0 ? Math.round((m.sum / totalCollectedMinor) * 100) : 0;
            return (
              <div key={m.method} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-medium text-slate-700">{m.method}</span>
                  <span className="font-semibold text-slate-900">{formatINR(m.sum)}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-teal-700" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Popular Services</h2>
          {popularServices.map((s) => (
            <div key={s.name} className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-medium text-slate-700">{s.name}</span>
                <span className="font-semibold text-slate-900">{s.count}</span>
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

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Staff Summary</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          {staffStats.map((st) => (
            <div
              key={st.name}
              className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 flex items-center justify-between"
            >
              <span className="font-semibold text-slate-900">{st.name}</span>
              <span className="text-slate-500">
                {st.completed}/{st.total} done
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
