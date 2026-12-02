import React, { useState } from 'react';
import { Plus, Megaphone, ArrowUp, ArrowDown, AlertCircle } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { formatINR, getLocalDateStr } from '../../utils/format';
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
    tenantStaff.find((s) => s.id === id)?.displayName ?? 'Any';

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
        <h1 className="text-xl font-bold text-slate-900">Walk-in Queue</h1>

        <div className="flex flex-wrap items-center gap-2">
          {tenantBranches.length > 1 && (
            <select
              value={activeBranchId}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Megaphone className="h-3.5 w-3.5 text-violet-600" />
            <span>Call Next</span>
          </button>
          <button
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-600"
          >
            <Plus className="h-4 w-4" />
            <span>Add Walk-in</span>
          </button>
        </div>
      </div>

      {/* 3 Simple Queue Columns */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Waiting */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Waiting
            </span>
            <span className="text-xs font-bold text-slate-900">{waitingList.length}</span>
          </div>
          <div className="p-3 space-y-2.5 min-h-[180px]">
            {waitingList.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">Empty</div>
            ) : (
              waitingList.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-lg border border-slate-200 p-3 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-semibold text-sm text-slate-900">
                      <span className="text-amber-600 mr-1.5">#{q.queueNumber}</span>
                      {q.customerName}
                    </div>
                    <div className="flex items-center gap-0.5">
                      <button
                        disabled={idx === 0}
                        onClick={() => reorderWalkIn(q.id, 'up')}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        disabled={idx === waitingList.length - 1}
                        onClick={() => reorderWalkIn(q.id, 'down')}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-500">
                    {q.serviceName} · {q.durationMinutes}m
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      onClick={() => callWalkIn(q.id)}
                      className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                    >
                      Call
                    </button>
                    <button
                      onClick={() => {
                        setAssignModalId(q.id);
                        setAssignStaffId(q.preferredStaffId ?? tenantStaff[0]?.id ?? '');
                        setAssignError('');
                      }}
                      className="rounded-md bg-teal-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-teal-800"
                    >
                      Start
                    </button>
                    <button
                      onClick={() => cancelWalkIn(q.id, 'cancelled')}
                      className="ml-auto text-xs text-slate-400 hover:text-rose-600 px-1"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Called */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Called
            </span>
            <span className="text-xs font-bold text-slate-900">{calledList.length}</span>
          </div>
          <div className="p-3 space-y-2.5 min-h-[180px]">
            {calledList.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">None</div>
            ) : (
              calledList.map((q) => (
                <div
                  key={q.id}
                  className="rounded-lg border border-violet-200 bg-violet-50/30 p-3 space-y-2"
                >
                  <div className="font-semibold text-sm text-slate-900">
                    #{q.queueNumber} · {q.customerName}
                  </div>
                  <div className="text-xs text-slate-500">
                    {q.serviceName} · {getStaffName(q.assignedStaffId)}
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => {
                        setAssignModalId(q.id);
                        setAssignStaffId(q.assignedStaffId ?? tenantStaff[0]?.id ?? '');
                        setAssignError('');
                      }}
                      className="rounded-md bg-teal-700 px-3 py-1 text-xs font-semibold text-white hover:bg-teal-800"
                    >
                      Start Service
                    </button>
                    <button
                      onClick={() => cancelWalkIn(q.id, 'no_show')}
                      className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-white"
                    >
                      No Show
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* In Chair */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              In Chair ({inServiceList.length})
            </span>
            <span className="text-xs text-slate-400">{completedList.length} done</span>
          </div>
          <div className="p-3 space-y-2.5 min-h-[180px]">
            {inServiceList.map((q) => (
              <div
                key={q.id}
                className="rounded-lg border border-teal-200 bg-teal-50/30 p-3 space-y-2"
              >
                <div className="font-semibold text-sm text-slate-900">
                  #{q.queueNumber} · {q.customerName}
                </div>
                <div className="text-xs text-slate-500">
                  {q.serviceName} · {getStaffName(q.assignedStaffId)}
                </div>
                <button
                  onClick={() => completeWalkIn(q.id)}
                  className="w-full rounded-md bg-emerald-600 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Complete
                </button>
              </div>
            ))}

            {inServiceList.length === 0 && (
              <div className="py-10 text-center text-xs text-slate-400">No active walk-ins</div>
            )}
          </div>
        </div>
      </div>

      {/* Add Walk-in Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Walk-in">
        <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Find Existing Customer</label>
            <input
              value={custSearch}
              onChange={(e) => setCustSearch(e.target.value)}
              placeholder="Search name or phone..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
            {matchingCustomers.length > 0 && (
              <div className="mt-1 rounded-lg border border-slate-200 divide-y max-h-24 overflow-y-auto">
                {matchingCustomers.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => {
                      setCustName(c.fullName);
                      setCustPhone(c.phone);
                      setCustSearch('');
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-50 flex justify-between"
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
              <label className="font-semibold text-slate-700 block mb-1">Name</label>
              <input
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                placeholder="Guest name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Phone</label>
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
                    {s.name} ({formatINR(s.priceMinor)})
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
              <option value="">Any Available</option>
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
              className="rounded-lg border border-slate-200 px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-white hover:bg-amber-600"
            >
              Add
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(assignModalId)}
        onClose={() => setAssignModalId(null)}
        title="Assign Staff & Start"
      >
        <div className="space-y-3 text-xs">
          {assignError && (
            <div className="flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{assignError}</span>
            </div>
          )}

          <select
            value={assignStaffId}
            onChange={(e) => setAssignStaffId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          >
            {tenantStaff
              .filter((s) => s.isActive && s.branchIds.includes(activeBranchId))
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.displayName}
                </option>
              ))}
          </select>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setAssignModalId(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button
              onClick={handleStartConfirm}
              className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white hover:bg-teal-800"
            >
              Start Now
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
