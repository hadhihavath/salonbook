import React, { useState } from 'react';
import { Plus, Edit2, Archive, RotateCcw, Clock, Globe } from 'lucide-react';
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Service Catalogue</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure categories, ₹ prices, durations, buffer times, and eligible staff
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
        >
          <Plus className="h-4 w-4" />
          <span>Add Service</span>
        </button>
      </div>

      <div className="space-y-6">
        {tenantCategories.map((cat) => {
          const items = tenantServices.filter((s) => s.categoryId === cat.id);
          return (
            <div key={cat.id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-5 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  {cat.name}
                </h2>
                <span className="text-xs text-slate-400">{items.length} services</span>
              </div>

              <div className="divide-y divide-slate-100">
                {items.map((svc) => (
                  <div
                    key={svc.id}
                    className={`p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      !svc.isActive ? 'opacity-55 bg-slate-50' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{svc.name}</span>
                        {!svc.isActive && (
                          <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                            Archived
                          </span>
                        )}
                        {svc.isOnlineBookable && svc.isActive && (
                          <span className="inline-flex items-center gap-1 rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700">
                            <Globe className="h-3 w-3" /> Online
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{svc.description}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {svc.durationMinutes} min
                          {svc.bufferMinutes > 0 ? ` (+${svc.bufferMinutes}m buffer)` : ''}
                        </span>
                        <span>• {svc.eligibleStaffIds.length} eligible staff</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <span className="text-base font-extrabold text-slate-900">
                        {formatINR(svc.priceMinor)}
                      </span>
                      <button
                        onClick={() => openEdit(svc)}
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                        title="Edit service"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => toggleServiceArchive(svc.id)}
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                        title={svc.isActive ? 'Archive service' : 'Restore service'}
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
        title={editId ? 'Edit Service' : 'Add New Service'}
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
              <label className="font-semibold text-slate-700 block mb-1">Price (₹ INR) *</label>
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
              <label className="font-semibold text-slate-700 block mb-1">
                Duration (minutes) *
              </label>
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
              <label className="font-semibold text-slate-700 block mb-1">
                Prep/Clean Buffer (mins)
              </label>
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
            <label className="font-semibold text-slate-700 block mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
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
            <span>Available for customer online booking</span>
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
              className="rounded-lg bg-teal-700 px-4 py-2 font-bold text-white hover:bg-teal-800"
            >
              Save Service
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
