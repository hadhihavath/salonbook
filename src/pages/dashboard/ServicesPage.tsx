import React, { useState } from 'react';
import { Plus, Edit2, Archive, RotateCcw } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { Service } from '../../types/domain';
import { formatINR } from '../../utils/format';
import { Modal } from '../../components/common/Modal';

export const ServicesPage: React.FC = () => {
  const {
    activeTenant,
    tenantCategories,
    tenantServices,
    tenantStaff,
    upsertService,
    toggleServiceArchive,
  } = useDemoStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(tenantCategories[0]?.id ?? '');
  const [description, setDescription] = useState('');
  const [priceRupees, setPriceRupees] = useState(300);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [bufferMinutes, setBufferMinutes] = useState(0);
  const [isOnlineBookable, setIsOnlineBookable] = useState(true);
  const [eligibleStaffIds, setEligibleStaffIds] = useState<string[]>([]);

  const openCreate = () => {
    setEditId(undefined);
    setName('');
    setCategoryId(tenantCategories[0]?.id ?? '');
    setDescription('');
    setPriceRupees(350);
    setDurationMinutes(30);
    setBufferMinutes(0);
    setIsOnlineBookable(true);
    setEligibleStaffIds(tenantStaff.filter((s) => s.isActive).map((s) => s.id));
    setModalOpen(true);
  };

  const openEdit = (svc: Service) => {
    setEditId(svc.id);
    setName(svc.name);
    setCategoryId(svc.categoryId);
    setDescription(svc.description);
    setPriceRupees(svc.priceMinor / 100);
    setDurationMinutes(svc.durationMinutes);
    setBufferMinutes(svc.bufferMinutes);
    setIsOnlineBookable(svc.isOnlineBookable);
    setEligibleStaffIds(svc.eligibleStaffIds);
    setModalOpen(true);
  };

  const toggleStaffEligibility = (staffId: string) => {
    setEligibleStaffIds((prev) =>
      prev.includes(staffId) ? prev.filter((id) => id !== staffId) : [...prev, staffId],
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    upsertService({
      id: editId,
      tenantId: activeTenant.id,
      categoryId: categoryId || tenantCategories[0]?.id,
      name: name.trim(),
      description: description.trim(),
      durationMinutes: Number(durationMinutes) || 30,
      bufferMinutes: Number(bufferMinutes) || 0,
      priceMinor: Math.max(0, Number(priceRupees) * 100),
      isOnlineBookable,
      isActive: true,
      sortOrder: tenantServices.length + 1,
      eligibleStaffIds,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-slate-900">Services</h1>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
        >
          <Plus className="h-4 w-4" />
          <span>Add Service</span>
        </button>
      </div>

      <div className="space-y-5">
        {tenantCategories.map((cat) => {
          const items = tenantServices.filter((s) => s.categoryId === cat.id);
          return (
            <div key={cat.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
                {cat.name}
              </div>

              <div className="divide-y divide-slate-100">
                {items.map((svc) => (
                  <div
                    key={svc.id}
                    className={`px-4 py-3 flex items-center justify-between gap-3 ${
                      !svc.isActive ? 'opacity-50' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {svc.name}
                        {!svc.isActive && (
                          <span className="ml-2 text-xs font-normal text-slate-400">(Archived)</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">{svc.durationMinutes} mins</div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold text-slate-900">
                        {formatINR(svc.priceMinor)}
                      </span>
                      <button
                        onClick={() => openEdit(svc)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => toggleServiceArchive(svc.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        {svc.isActive ? (
                          <Archive className="h-3.5 w-3.5" />
                        ) : (
                          <RotateCcw className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? 'Edit Service' : 'New Service'}
      >
        <form onSubmit={handleSave} className="space-y-3.5 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Service Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                {tenantCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Price (₹) *</label>
              <input
                type="number"
                min={0}
                required
                value={priceRupees}
                onChange={(e) => setPriceRupees(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Duration (mins) *</label>
              <input
                type="number"
                min={5}
                step={5}
                required
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Buffer (mins)</label>
              <input
                type="number"
                min={0}
                step={5}
                value={bufferMinutes}
                onChange={(e) => setBufferMinutes(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1.5">Eligible Staff</label>
            <div className="flex flex-wrap gap-2">
              {tenantStaff.map((st) => (
                <label
                  key={st.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={eligibleStaffIds.includes(st.id)}
                    onChange={() => toggleStaffEligibility(st.id)}
                  />
                  <span>{st.displayName}</span>
                </label>
              ))}
            </div>
          </div>

          <label className="inline-flex items-center gap-2 font-medium text-slate-700">
            <input
              type="checkbox"
              checked={isOnlineBookable}
              onChange={(e) => setIsOnlineBookable(e.target.checked)}
            />
            <span>Bookable online</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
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
