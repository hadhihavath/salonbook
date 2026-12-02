import React, { useState } from 'react';
import { Plus, Edit2 } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { StaffProfile } from '../../types/domain';
import { Modal } from '../../components/common/Modal';

export const StaffPage: React.FC = () => {
  const {
    activeTenant,
    tenantStaff,
    tenantBranches,
    upsertStaff,
    toggleStaffActive,
  } = useDemoStore();

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [displayName, setDisplayName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [phone, setPhone] = useState('');
  const [branchIds, setBranchIds] = useState<string[]>([]);

  const openNew = () => {
    setEditId(undefined);
    setDisplayName('');
    setRoleTitle('Senior Stylist');
    setPhone('');
    setBranchIds(tenantBranches[0] ? [tenantBranches[0].id] : []);
    setOpen(true);
  };

  const openEdit = (st: StaffProfile) => {
    setEditId(st.id);
    setDisplayName(st.displayName);
    setRoleTitle(st.roleTitle);
    setPhone(st.phone);
    setBranchIds(st.branchIds);
    setOpen(true);
  };

  const toggleBranch = (id: string) => {
    setBranchIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    upsertStaff({
      id: editId,
      tenantId: activeTenant.id,
      displayName: displayName.trim(),
      roleTitle: roleTitle.trim(),
      phone: phone.trim(),
      avatarColor: '#0f766e',
      branchIds: branchIds.length > 0 ? branchIds : [tenantBranches[0]?.id],
      isBookable: true,
      isActive: true,
    });
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-slate-900">Staff</h1>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
        >
          <Plus className="h-4 w-4" />
          <span>Add Staff</span>
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tenantStaff.map((st) => (
          <div
            key={st.id}
            className={`rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-3 ${
              !st.isActive ? 'opacity-55' : ''
            }`}
          >
            <div className="min-w-0">
              <div className="font-semibold text-sm text-slate-900 truncate">{st.displayName}</div>
              <div className="text-xs text-slate-500 truncate">{st.roleTitle}</div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => toggleStaffActive(st.id)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  st.isActive
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {st.isActive ? 'Active' : 'Off'}
              </button>
              <button
                onClick={() => openEdit(st)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editId ? 'Edit Staff' : 'Add Staff'}
      >
        <form onSubmit={handleSave} className="space-y-3.5 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Name *</label>
            <input
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Role</label>
              <input
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Phone *</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1.5">Branches</label>
            <div className="flex flex-wrap gap-2">
              {tenantBranches.map((br) => (
                <label
                  key={br.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={branchIds.includes(br.id)}
                    onChange={() => toggleBranch(br.id)}
                  />
                  <span>{br.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white hover:bg-teal-800"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
