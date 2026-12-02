import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Building2, IndianRupee, ArrowLeft, Clock } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { formatINR } from '../../utils/format';
import { StatusBadge } from '../../components/common/StatusBadge';

export const SuperAdminPage: React.FC = () => {
  const {
    state,
    adminUpdateTenantStatus,
    adminExtendTrial,
    switchTenant,
    switchRole,
  } = useDemoStore();
  const navigate = useNavigate();

  const activeTenants = state.tenants.filter((t) => t.status === 'active').length;
  const trialTenants = state.tenants.filter((t) => t.status === 'trial').length;
  const mrrMinor = activeTenants * 79900;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24">
      <header className="border-b border-slate-800 bg-slate-900/90 px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ShieldAlert className="h-5 w-5 text-teal-400" />
          <span className="font-bold text-sm sm:text-base">
            Chairly SaaS Control Plane (Super Admin)
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              switchRole('owner');
              navigate('/dashboard');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Salon Dashboard</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4 sm:p-6 space-y-6">
        {/* Platform KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <div className="text-xs text-slate-400 flex items-center justify-between">
              <span>Total Tenant Salons</span>
              <Building2 className="h-4 w-4 text-teal-400" />
            </div>
            <div className="mt-2 text-2xl font-extrabold">{state.tenants.length}</div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <div className="text-xs text-slate-400">Active Paying</div>
            <div className="mt-2 text-2xl font-extrabold text-emerald-400">{activeTenants}</div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <div className="text-xs text-slate-400">In 14-Day Trial</div>
            <div className="mt-2 text-2xl font-extrabold text-sky-400">{trialTenants}</div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <div className="text-xs text-slate-400 flex items-center justify-between">
              <span>Estimated MRR</span>
              <IndianRupee className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-emerald-400">
              {formatINR(mrrMinor)}
            </div>
          </div>
        </div>

        {/* Tenant Lifecycle Table */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-x-auto">
          <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-bold">Tenant Businesses & Subscriptions</h2>
            <span className="text-xs text-slate-400">
              All actions are recorded in the platform audit log
            </span>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-800/60 text-slate-400 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Business</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {state.tenants.map((t) => {
                const sub = state.subscriptions.find((s) => s.tenantId === t.id);
                return (
                  <tr key={t.id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <div className="font-bold text-white">{t.name}</div>
                      <div className="text-slate-400">
                        /book/{t.slug} · {t.phone}
                      </div>
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-300">{t.businessType}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {sub ? `${sub.planName} (${formatINR(sub.priceMinor)}/mo)` : 'Pro'}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                      <button
                        onClick={() => adminExtendTrial(t.id, 7)}
                        className="rounded-lg border border-slate-700 px-2.5 py-1 text-sky-300 hover:bg-slate-800"
                      >
                        +7d Trial
                      </button>
                      {t.status !== 'active' ? (
                        <button
                          onClick={() => adminUpdateTenantStatus(t.id, 'active')}
                          className="rounded-lg bg-emerald-600 px-2.5 py-1 font-semibold text-white hover:bg-emerald-700"
                        >
                          Activate
                        </button>
                      ) : (
                        <button
                          onClick={() => adminUpdateTenantStatus(t.id, 'suspended')}
                          className="rounded-lg bg-rose-600/80 px-2.5 py-1 font-semibold text-white hover:bg-rose-600"
                        >
                          Suspend
                        </button>
                      )}
                      <button
                        onClick={() => {
                          switchTenant(t.id);
                          switchRole('owner');
                          navigate('/dashboard');
                        }}
                        className="rounded-lg bg-teal-700 px-2.5 py-1 font-semibold text-white hover:bg-teal-600"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Platform Audit Log */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="text-sm font-bold flex items-center gap-2 mb-3">
            <Clock className="h-4 w-4 text-teal-400" />
            Recent Audit Logs
          </h2>
          <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
            {state.auditLogs.slice(0, 25).map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
              >
                <div>
                  <span className="font-mono font-bold text-teal-300 mr-2">{log.action}</span>
                  <span className="text-slate-200">{log.summary}</span>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0">
                  {log.actorName} ({log.actorRole}) ·{' '}
                  {new Date(log.createdAt).toLocaleTimeString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};
