import React, { useState } from 'react';
import { CalendarOff, Plus } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { getLocalDateStr } from '../../utils/format';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const ShiftsPage: React.FC = () => {
  const {
    state,
    tenantBranches,
    tenantStaff,
    updateBranchHours,
    updateStaffSchedule,
    addStaffLeave,
  } = useDemoStore();

  const [selectedBranchId, setSelectedBranchId] = useState(tenantBranches[0]?.id ?? '');
  const [selectedStaffId, setSelectedStaffId] = useState(tenantStaff[0]?.id ?? '');
  const [leaveDate, setLeaveDate] = useState(getLocalDateStr());
  const [leaveReason, setLeaveReason] = useState('');

  const branchHours = state.businessHours
    .filter((b) => b.branchId === selectedBranchId)
    .sort((a, b) => a.weekday - b.weekday);

  const staffSchedules = state.staffSchedules.filter((s) => s.staffId === selectedStaffId);
  const staffLeaves = state.staffLeaves.filter((l) =>
    tenantStaff.some((st) => st.id === l.staffId),
  );

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const st = tenantStaff.find((s) => s.id === selectedStaffId);
    if (!st) return;
    addStaffLeave({
      staffId: st.id,
      branchId: st.branchIds[0] || selectedBranchId,
      date: leaveDate,
      startsAt: '09:30',
      endsAt: '21:30',
      status: 'approved',
      reason: leaveReason || 'Personal leave',
    });
    setLeaveReason('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          Availability, Shifts & Leave
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Any change here updates live customer booking slots immediately
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Branch Opening Hours */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Branch Opening Hours</h2>
            <select
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
            >
              {tenantBranches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 text-xs">
            {branchHours.map((bh) => (
              <div
                key={bh.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2"
              >
                <span className="font-semibold text-slate-800 w-24">
                  {WEEKDAYS[bh.weekday]}
                </span>
                <label className="inline-flex items-center gap-1.5 text-slate-600">
                  <input
                    type="checkbox"
                    checked={bh.isClosed}
                    onChange={(e) =>
                      updateBranchHours({ ...bh, isClosed: e.target.checked })
                    }
                  />
                  <span>Closed</span>
                </label>
                {!bh.isClosed && (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="time"
                      value={bh.opensAt}
                      onChange={(e) =>
                        updateBranchHours({ ...bh, opensAt: e.target.value })
                      }
                      className="rounded border border-slate-200 bg-white px-2 py-1"
                    />
                    <span>–</span>
                    <input
                      type="time"
                      value={bh.closesAt}
                      onChange={(e) =>
                        updateBranchHours({ ...bh, closesAt: e.target.value })
                      }
                      className="rounded border border-slate-200 bg-white px-2 py-1"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Staff Weekly Shifts */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Staff Weekly Shifts & Breaks</h2>
            <select
              value={selectedStaffId}
              onChange={(e) => setSelectedStaffId(e.target.value)}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
            >
              {tenantStaff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.displayName}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 text-xs">
            {WEEKDAYS.map((dayName, weekday) => {
              const sched = staffSchedules.find((s) => s.weekday === weekday);
              const staffObj = tenantStaff.find((s) => s.id === selectedStaffId);
              return (
                <div
                  key={dayName}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2"
                >
                  <span className="font-semibold text-slate-800 w-24">{dayName}</span>
                  {sched ? (
                    <>
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={sched.isActive}
                          onChange={(e) =>
                            updateStaffSchedule({ ...sched, isActive: e.target.checked })
                          }
                        />
                        <span>Working</span>
                      </label>
                      {sched.isActive && (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="time"
                            value={sched.startsAt}
                            onChange={(e) =>
                              updateStaffSchedule({ ...sched, startsAt: e.target.value })
                            }
                            className="rounded border border-slate-200 bg-white px-2 py-1"
                          />
                          <span>–</span>
                          <input
                            type="time"
                            value={sched.endsAt}
                            onChange={(e) =>
                              updateStaffSchedule({ ...sched, endsAt: e.target.value })
                            }
                            className="rounded border border-slate-200 bg-white px-2 py-1"
                          />
                        </div>
                      )}
                    </>
                  ) : (
                    <button
                      onClick={() =>
                        updateStaffSchedule({
                          id: `ss_${selectedStaffId}_${weekday}`,
                          staffId: selectedStaffId,
                          branchId: staffObj?.branchIds[0] || selectedBranchId,
                          weekday,
                          startsAt: '09:30',
                          endsAt: '20:30',
                          isActive: true,
                        })
                      }
                      className="text-teal-700 font-semibold hover:underline"
                    >
                      + Enable Shift (Weekly Off)
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-400">
            Default daily lunch break (1:30 PM – 2:15 PM) is automatically excluded from customer slots.
          </p>
        </div>
      </div>

      {/* Staff Leave Logger */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <CalendarOff className="h-4 w-4 text-rose-600" />
          Staff Leaves & Exceptional Off Days
        </h2>

        <form onSubmit={handleLeaveSubmit} className="flex flex-wrap items-end gap-3 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Staff</label>
            <select
              value={selectedStaffId}
              onChange={(e) => setSelectedStaffId(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2"
            >
              {tenantStaff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.displayName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Date</label>
            <input
              type="date"
              value={leaveDate}
              onChange={(e) => setLeaveDate(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="font-semibold text-slate-700 block mb-1">Reason</label>
            <input
              value={leaveReason}
              onChange={(e) => setLeaveReason(e.target.value)}
              placeholder="e.g., Medical / Family function"
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 font-bold text-white hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" /> Add Approved Leave
          </button>
        </form>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
          {staffLeaves.map((lv) => {
            const st = tenantStaff.find((s) => s.id === lv.staffId);
            return (
              <div
                key={lv.id}
                className="rounded-xl border border-rose-100 bg-rose-50/50 p-3 flex justify-between items-center"
              >
                <div>
                  <div className="font-bold text-slate-900">{st?.displayName}</div>
                  <div className="text-slate-600">
                    {lv.date} · {lv.reason}
                  </div>
                </div>
                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-800">
                  {lv.status}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
