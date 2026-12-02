import React from 'react';
import { CheckCircle2, CreditCard, Users } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { formatINR } from '../../utils/format';
import { StatusBadge } from '../../components/common/StatusBadge';

export const SubscriptionPage: React.FC = () => {
  const { activeTenant, activeSubscription, tenantStaff, pushToast } = useDemoStore();
  const activeStaffCount = tenantStaff.filter((s) => s.isActive).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          Subscription & Billing
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage your Chairly SaaS plan, staff seats, and renewal invoices
        </p>
      </div>

      {activeSubscription && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {activeSubscription.planName}
                  </h2>
                  <StatusBadge status={activeSubscription.status} />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Account: {activeTenant.name} · Period: {activeSubscription.currentPeriodStart} to{' '}
                  {activeSubscription.currentPeriodEnd}
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-extrabold text-slate-900">
                  {formatINR(activeSubscription.priceMinor)}
                </div>
                <div className="text-xs text-slate-500">per month</div>
              </div>
            </div>

            {/* Usage Meter */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between font-semibold">
                <span className="inline-flex items-center gap-1.5 text-slate-700">
                  <Users className="h-4 w-4 text-teal-700" /> Staff Seats Used
                </span>
                <span>
                  {activeStaffCount} / {activeSubscription.staffLimit}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-teal-700"
                  style={{
                    width: `${Math.min(100, Math.round((activeStaffCount / activeSubscription.staffLimit) * 100))}%`,
                  }}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() =>
                  pushToast('Demo mode: Razorpay/UPI Autopay checkout opens in production.', 'info')
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-800"
              >
                <CreditCard className="h-4 w-4" />
                <span>Renew / Manage Payment Method</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900">Included in Pro</h3>
            {[
              'Public online booking website + QR',
              'Walk-in queue board',
              'Conflict-free staff calendar',
              'Cash, UPI & Card receipts',
              'Customer history & CRM',
              'Daily operational reports',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 text-slate-700">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Invoice History */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 text-sm font-bold text-slate-900">
          Subscription Invoices
        </div>
        {!activeSubscription || activeSubscription.invoices.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            Currently in 14-day free trial — no invoices billed yet.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Invoice #</th>
                <th className="px-4 py-3">Billing Period</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeSubscription.invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="px-4 py-3 font-mono font-bold text-slate-900">
                    {inv.invoiceNumber}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{inv.periodLabel}</td>
                  <td className="px-4 py-3 font-bold">{formatINR(inv.amountMinor)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={inv.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
