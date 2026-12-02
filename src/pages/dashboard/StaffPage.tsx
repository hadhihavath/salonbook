import React, { useState } from 'react';
import { Plus, Edit2, Phone, MapPin } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { StaffProfile } from '../../types/domain';
import { Modal } from '../../components/common/Modal';

export const StaffPage: React.FC = () => {
  const {
    activeTenant,
    tenantStaff,
    tenantBranches,
    tenantServices,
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Staff Directory</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage stylists, barbers, branch assignments, and online bookability
          </p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
        >
          <Plus className="h-4 w-4" />
          <span>Add Staff</span>
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tenantStaff.map((st) => {
          const branchesText = tenantBranches
            .filter((b) => st.branchIds.includes(b.id))
            .map((b) => b.name)
            .join(', ');
          const serviceCount = tenantServices.filter((svc) =>
            svc.eligibleStaffIds.includes(st.id),
          ).length;

          return (
            <div
              key={st.id}
              className={`rounded-2xl border border-slate-200 bg-white p-5 space-y-3 ${
                !st.isActive ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="h-11 w-11 rounded-full text-white flex items-center justify-center font-bold text-sm"
                    style={{ backgroundColor: st.avatarColor }}
                  >
                    {st.displayName
                      .split(' ')
                      .map((x) => x[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <div>
                    <div className="font-bold text-sm text-slate-900">{st.displayName}</div>
                    <div className="text-xs text-slate-500">{st.roleTitle}</div>
                  </div>
                </div>
                <button
                  onClick={() => openEdit(st)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="space-y-1 text-xs text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <span>{st.phone}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  <span>{branchesText || 'No branch'}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">{serviceCount} assigned services</span>
                <button
                  onClick={() => toggleStaffActive(st.id)}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    st.isActive
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {st.isActive ? 'Active' : 'Inactive'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editId ? 'Edit Staff Member' : 'Add Staff Member'}
      >
        <form onSubmit={handleSave} className="space-y-3.5 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Display Name *</label>
            <input
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Title / Specialty</label>
              <input
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Mobile *</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1.5">Branch Access</label>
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
              className="rounded-lg bg-teal-700 px-4 py-2 font-bold text-white hover:bg-teal-800"
            >
              Save Staff
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
