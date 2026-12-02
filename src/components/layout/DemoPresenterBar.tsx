import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  SlidersHorizontal,
  RotateCcw,
  CalendarPlus,
  UserPlus,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { ROLE_LABELS } from '../../engine/rbac';
import { RoleName } from '../../types/domain';

export const DemoPresenterBar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const {
    state,
    activeTenant,
    tenantStaff,
    switchTenant,
    switchRole,
    switchStaffActor,
    resetDemoData,
    simulateIncomingOnlineBooking,
    simulateWalkInArrival,
  } = useDemoStore();
  const navigate = useNavigate();
  const location = useLocation();

  const demoTenants = state.tenants.slice(0, 2); // Malabar Cuts + AURA Beauty (+ any newly onboarded)
  const selectableTenants = state.tenants.filter(
    (t) => t.id === 'ten_malabar' || t.id === 'ten_aura' || !['ten_kairali', 'ten_trivandrum'].includes(t.id),
  );
  void demoTenants;

  return (
    <div className="fixed bottom-4 right-4 z-[60] max-w-[calc(100vw-2rem)] print:hidden">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xl ring-1 ring-white/15 hover:bg-slate-800 transition"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-teal-400" />
          <span>Demo Controls</span>
          <span className="hidden sm:inline rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-teal-200">
            {activeTenant.name.split(' ')[0]} · {state.activeRole.replace('_', ' ')}
          </span>
          <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
        </button>
      ) : (
        <div className="w-[340px] sm:w-[390px] rounded-2xl border border-slate-700 bg-slate-900 p-4 text-white shadow-2xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-teal-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                Live Sales Demo Controls
              </span>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              title="Minimize"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 space-y-3 text-xs">
            {/* Business Switcher */}
            <div>
              <label className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400 mb-1">
                <Store className="h-3 w-3" /> Demo Business
              </label>
              <select
                value={activeTenant.id}
                onChange={(e) => switchTenant(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs text-white focus:border-teal-500 focus:outline-none"
              >
                {selectableTenants.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.businessType})
                  </option>
                ))}
              </select>
            </div>

            {/* Role Switcher */}
            <div>
              <label className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400 mb-1">
                <ShieldCheck className="h-3 w-3" /> Active Role (RBAC Preview)
              </label>
              <select
                value={state.activeRole}
                onChange={(e) => {
                  const role = e.target.value as RoleName;
                  switchRole(role);
                  if (role === 'super_admin') {
                    navigate('/admin');
                  } else if (location.pathname.startsWith('/admin')) {
                    navigate('/dashboard');
                  }
                }}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs text-white focus:border-teal-500 focus:outline-none"
              >
                {(Object.keys(ROLE_LABELS) as RoleName[]).map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>

            {state.activeRole === 'staff' && (
              <div>
                <label className="text-[11px] font-medium text-slate-400 mb-1 block">
                  Logged-in Staff Member
                </label>
                <select
                  value={state.activeStaffActorId}
                  onChange={(e) => switchStaffActor(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs text-white"
                >
                  {tenantStaff.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.displayName} ({st.roleTitle})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Quick Surface Jump */}
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              <button
                onClick={() => navigate('/')}
                className="rounded-lg bg-slate-800 px-2 py-1.5 font-medium text-slate-200 hover:bg-slate-700 transition"
              >
                Website
              </button>
              <button
                onClick={() => navigate(`/book/${activeTenant.slug}`)}
                className="flex items-center justify-center gap-1 rounded-lg bg-teal-600/20 border border-teal-500/40 px-2 py-1.5 font-medium text-teal-200 hover:bg-teal-600/30 transition"
              >
                <span>Booking Page</span>
                <ExternalLink className="h-3 w-3" />
              </button>
              <button
                onClick={() =>
                  navigate(state.activeRole === 'super_admin' ? '/admin' : '/dashboard')
                }
                className="rounded-lg bg-teal-600 px-2 py-1.5 font-semibold text-white hover:bg-teal-500 transition"
              >
                Dashboard
              </button>
            </div>

            {/* Live Event Triggers */}
            <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-slate-800">
              <button
                onClick={simulateIncomingOnlineBooking}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-2 font-medium text-sky-300 hover:bg-slate-700 transition"
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                <span>+ Online Booking</span>
              </button>
              <button
                onClick={simulateWalkInArrival}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-2 font-medium text-amber-300 hover:bg-slate-700 transition"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>+ Walk-in Arrival</span>
              </button>
            </div>

            <button
              onClick={resetDemoData}
              className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 py-1.5 text-[11px] font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset All Demo Data</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
