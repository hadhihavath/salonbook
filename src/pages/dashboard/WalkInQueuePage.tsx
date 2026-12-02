import React, { useState } from 'react';
import {
  Plus,
  Megaphone,
  Play,
  CheckCircle2,
  XCircle,
  ArrowUp,
  ArrowDown,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { formatINR, getLocalDateStr } from '../../utils/format';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';

export const WalkInQueuePage: React.FC = () => {
  const {
    tenantBranches,
    tenantServices,
    tenantStaff,
    tenantCustomers,
    tenantQueue,
    addWalkIn,
    callWalkIn,
    startWalkInService,
    completeWalkIn,
    cancelWalkIn,
    reorderWalkIn,
    pushToast,
  } = useDemoStore();

  const today = getLocalDateStr();
  const [branchFilter, setBranchFilter] = useState(tenantBranches[0]?.id ?? '');
  const activeBranchId = tenantBranches.some((b) => b.id === branchFilter)
    ? branchFilter
    : tenantBranches[0]?.id ?? '';

  const [addOpen, setAddOpen] = useState(false);
  const [custSearch, setCustSearch] = useState('');
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [serviceId, setServiceId] = useState(tenantServices[0]?.id ?? '');
  const [prefStaffId, setPrefStaffId] = useState<string>('');

  const [assignModalId, setAssignModalId] = useState<string | null>(null);
  const [assignStaffId, setAssignStaffId] = useState(tenantStaff[0]?.id ?? '');
  const [assignError, setAssignError] = useState('');

  const branchQueue = tenantQueue.filter(
    (q) => q.branchId === activeBranchId && q.queueDate === today,
  );
  const waitingList = branchQueue.filter((q) => q.status === 'waiting');
  const calledList = branchQueue.filter((q) => q.status === 'called');
  const inServiceList = branchQueue.filter((q) => q.status === 'in_service');
  const completedList = branchQueue.filter((q) => q.status === 'completed');

  const getStaffName = (id: string | null) =>
    tenantStaff.find((s) => s.id === id)?.displayName ?? 'Any Available';

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addWalkIn({
      branchId: activeBranchId,
      serviceId: serviceId || tenantServices[0]?.id,
      preferredStaffId: prefStaffId || null,
      customerName: custName,
      customerPhone: custPhone,
    });
    if (res.ok) {
      setAddOpen(false);
      setCustName('');
      setCustPhone('');
      setCustSearch('');
    }
  };

  const handleStartConfirm = () => {
    if (!assignModalId) return;
    setAssignError('');
    const res = startWalkInService(assignModalId, assignStaffId);
    if (!res.ok) {
      setAssignError(res.error || 'Staff busy');
      return;
    }
    setAssignModalId(null);
  };

  const handleCallNext = () => {
    const next = waitingList[0];
    if (!next) {
      pushToast('No waiting customers in queue', 'info');
      return;
    }
    callWalkIn(next.id, next.preferredStaffId ?? tenantStaff[0]?.id);
  };

  const matchingCustomers = custSearch.trim()
    ? tenantCustomers.filter(
        (c) =>
          c.fullName.toLowerCase().includes(custSearch.toLowerCase()) ||
          c.phone.includes(custSearch),
      )
    : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Live Walk-in Queue
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Scoped by branch & date · Prevents walk-ins from overlapping booked staff slots
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tenantBranches.length > 1 && (
            <select
              value={activeBranchId}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              {tenantBranches.map((br) => (
                <option key={br.id} value={br.id}>
                  {br.name}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={handleCallNext}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-xs font-bold text-violet-800 hover:bg-violet-100"
          >
            <Megaphone className="h-4 w-4" />
            <span>Call Next</span>
          </button>
          <button
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white hover:bg-amber-600 shadow-xs"
          >
            <Plus className="h-4 w-4" />
            <span>Add Walk-in</span>
          </button>
        </div>
      </div>

      {/* Queue Columns */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Waiting */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-4 py-3 bg-amber-50/70 border-b border-amber-100 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
              Waiting ({waitingList.length})
            </span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <div className="p-3 space-y-2.5 min-h-[200px]">
            {waitingList.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">Queue is clear</div>
            ) : (
              waitingList.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="h-8 w-8 rounded-lg bg-amber-500 text-white flex items-center justify-center font-extrabold text-xs">
                        #{q.queueNumber}
                      </span>
                      <div>
                        <div className="text-sm font-bold text-slate-900">{q.customerName}</div>
                        <div className="text-[11px] text-slate-500">{q.customerPhone}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        disabled={idx === 0}
                        onClick={() => reorderWalkIn(q.id, 'up')}
                        className="rounded p-1 text-slate-400 hover:bg-white disabled:opacity-30"
                        title="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        disabled={idx === waitingList.length - 1}
                        onClick={() => reorderWalkIn(q.id, 'down')}
                        className="rounded p-1 text-slate-400 hover:bg-white disabled:opacity-30"
                        title="Move down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600">
                    <strong>{q.serviceName}</strong> ({q.durationMinutes}m · {formatINR(q.priceMinor)})
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Prefers: {getStaffName(q.preferredStaffId)} · Est. position #{idx + 1}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      onClick={() => callWalkIn(q.id)}
                      className="rounded-lg bg-violet-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-violet-700"
                    >
                      Call
                    </button>
                    <button
                      onClick={() => {
                        setAssignModalId(q.id);
                        setAssignStaffId(q.preferredStaffId ?? tenantStaff[0]?.id ?? '');
                        setAssignError('');
                      }}
                      className="rounded-lg bg-teal-700 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-teal-800"
                    >
                      Assign & Start
                    </button>
                    <button
                      onClick={() => cancelWalkIn(q.id, 'cancelled')}
                      className="rounded-lg border border-slate-200 px-2 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-white"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Called & Ready */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-4 py-3 bg-violet-50/70 border-b border-violet-100 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-violet-900">
              Called ({calledList.length})
            </span>
            <Megaphone className="h-4 w-4 text-violet-600" />
          </div>
          <div className="p-3 space-y-2.5 min-h-[200px]">
            {calledList.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">No called guests</div>
            ) : (
              calledList.map((q) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-violet-200 bg-violet-50/40 p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">
                      #{q.queueNumber} · {q.customerName}
                    </span>
                    <StatusBadge status={q.status} />
                  </div>
                  <div className="text-xs text-slate-600">
                    {q.serviceName} · Staff: <strong>{getStaffName(q.assignedStaffId)}</strong>
                  </div>
                  <div className="flex gap-1.5 pt-1">
                    <button
                      onClick={() => {
                        setAssignModalId(q.id);
                        setAssignStaffId(q.assignedStaffId ?? tenantStaff[0]?.id ?? '');
                        setAssignError('');
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-teal-800"
                    >
                      <Play className="h-3 w-3" /> Start Service
                    </button>
                    <button
                      onClick={() => cancelWalkIn(q.id, 'no_show')}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      <XCircle className="h-3 w-3" /> No Show
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* In Service & Recently Completed */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-4 py-3 bg-teal-50/70 border-b border-teal-100 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-900">
              In Chair ({inServiceList.length}) · Done ({completedList.length})
            </span>
            <CheckCircle2 className="h-4 w-4 text-teal-700" />
          </div>
          <div className="p-3 space-y-2.5 min-h-[200px]">
            {inServiceList.map((q) => (
              <div
                key={q.id}
                className="rounded-xl border border-teal-200 bg-teal-50/50 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">
                    #{q.queueNumber} · {q.customerName}
                  </span>
                  <StatusBadge status="in_service" />
                </div>
                <div className="text-xs text-slate-600">
                  {q.serviceName} · With <strong>{getStaffName(q.assignedStaffId)}</strong>
                </div>
                <button
                  onClick={() => completeWalkIn(q.id)}
                  className="w-full rounded-lg bg-emerald-600 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Complete Service
                </button>
              </div>
            ))}

            {completedList.slice(0, 4).map((q) => (
              <div
                key={q.id}
                className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-bold text-slate-700">
                    #{q.queueNumber} {q.customerName}
                  </span>
                  <div className="text-[11px] text-slate-500">{q.serviceName}</div>
                </div>
                <StatusBadge status="completed" />
              </div>
            ))}

            {inServiceList.length === 0 && completedList.length === 0 && (
              <div className="py-10 text-center text-xs text-slate-400">
                No active walk-in chairs yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Walk-in Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Walk-in Customer"
        subtitle="Search existing customer or register quick walk-in guest"
      >
        <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">
              Quick Lookup Existing Customer
            </label>
            <input
              value={custSearch}
              onChange={(e) => setCustSearch(e.target.value)}
              placeholder="Search by name or phone..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
            {matchingCustomers.length > 0 && (
              <div className="mt-1.5 rounded-lg border border-slate-200 divide-y max-h-28 overflow-y-auto">
                {matchingCustomers.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => {
                      setCustName(c.fullName);
                      setCustPhone(c.phone);
                      setCustSearch('');
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-teal-50 flex justify-between"
                  >
                    <span className="font-semibold">{c.fullName}</span>
                    <span className="text-slate-500">{c.phone}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Customer Name</label>
              <input
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                placeholder="Guest name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Mobile (Optional)</label>
              <input
                value={custPhone}
                onChange={(e) => setCustPhone(e.target.value)}
                placeholder="10-digit mobile"
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Service</label>
            <select
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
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

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Staff Preference</label>
            <select
              value={prefStaffId}
              onChange={(e) => setPrefStaffId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="">Any Available Staff</option>
              {tenantStaff
                .filter((s) => s.isActive && s.branchIds.includes(activeBranchId))
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.displayName}
                  </option>
                ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-amber-500 px-4 py-2 font-bold text-white hover:bg-amber-600"
            >
              Add to Queue
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign Staff & Start Modal */}
      <Modal
        open={Boolean(assignModalId)}
        onClose={() => setAssignModalId(null)}
        title="Assign Staff & Start Service"
        subtitle="Verifies staff has no overlapping active booking right now"
      >
        <div className="space-y-3 text-xs">
          {assignError && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{assignError}</span>
            </div>
          )}

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Select Barber / Stylist</label>
            <select
              value={assignStaffId}
              onChange={(e) => setAssignStaffId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              {tenantStaff
                .filter((s) => s.isActive && s.branchIds.includes(activeBranchId))
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.displayName} ({s.roleTitle})
                  </option>
                ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setAssignModalId(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button
              onClick={handleStartConfirm}
              className="rounded-lg bg-teal-700 px-4 py-2 font-bold text-white hover:bg-teal-800"
            >
              Start Now
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
