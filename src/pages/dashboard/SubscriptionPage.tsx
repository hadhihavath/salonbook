import React from 'react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { formatINR } from '../../utils/format';
import { StatusBadge } from '../../components/common/StatusBadge';

export const SubscriptionPage: React.FC = () => {
  const { activeSubscription, tenantStaff, pushToast } = useDemoStore();
  const activeStaffCount = tenantStaff.filter((s) => s.isActive).length;

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-slate-900">Subscription</h1>

      {activeSubscription && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-bold text-slate-900">
                {activeSubscription.planName}
              </h2>
              <StatusBadge status={activeSubscription.status} />
            </div>
            <div className="text-lg font-bold text-slate-900">
              {formatINR(activeSubscription.priceMinor)}/mo
            </div>
          </div>

          <div className="text-xs text-slate-500">
            Staff seats: <strong>{activeStaffCount}</strong> / {activeSubscription.staffLimit} ·
            Current period ends {activeSubscription.currentPeriodEnd}
          </div>

          <button
            onClick={() =>
              pushToast('Demo mode: Razorpay/UPI subscription checkout opens in production.', 'info')
            }
            className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          >
            Manage Billing
          </button>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
          Invoices
        </div>
        {!activeSubscription || activeSubscription.invoices.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            Currently in free trial — no invoices yet.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <tbody className="divide-y divide-slate-100">
              {activeSubscription.invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="px-4 py-3 font-mono font-semibold text-slate-900">
                    {inv.invoiceNumber}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{inv.periodLabel}</td>
                  <td className="px-4 py-3 font-semibold">{formatINR(inv.amountMinor)}</td>
                  <td className="px-4 py-3 text-right">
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
