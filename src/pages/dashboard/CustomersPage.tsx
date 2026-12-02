import React, { useMemo, useState } from 'react';
import { Search, Plus, Lock, User, AlertCircle } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { Customer } from '../../types/domain';
import { formatDateFriendly, formatINR } from '../../utils/format';
import { Modal } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/StatusBadge';

export const CustomersPage: React.FC = () => {
  const { tenantCustomers, tenantBookings, upsertCustomer, can } = useDemoStore();
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [formId, setFormId] = useState<string | undefined>(undefined);
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return tenantCustomers;
    const q = search.toLowerCase();
    return tenantCustomers.filter(
      (c) => c.fullName.toLowerCase().includes(q) || c.phone.includes(q),
    );
  }, [tenantCustomers, search]);

  const openNew = () => {
    setFormId(undefined);
    setFormName('');
    setFormPhone('');
    setFormNotes('');
    setFormError('');
    setEditOpen(true);
  };

  const openEdit = (c: Customer) => {
    setFormId(c.id);
    setFormName(c.fullName);
    setFormPhone(c.phone);
    setFormNotes(c.notes ?? '');
    setFormError('');
    setEditOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = upsertCustomer({
      id: formId,
      fullName: formName,
      phone: formPhone,
      notes: formNotes,
    });
    if (!res.ok) {
      setFormError(res.error || 'Failed to save customer');
      return;
    }
    setEditOpen(false);
  };

  const getCustomerBookings = (custId: string) =>
    tenantBookings.filter((b) => b.customerId === custId);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Customer CRM</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Phone-deduplicated customer profiles, visit history, and permission-restricted notes
          </p>
        </div>
        {can('customer.manage') && (
          <button
            onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" />
            <span>Add Customer</span>
          </button>
        )}
      </div>

      <div className="relative">
        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer by name or +91 mobile number..."
          className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2.5 text-xs focus:border-teal-600 focus:outline-none"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c) => {
          const visits = getCustomerBookings(c.id);
          return (
            <div
              key={c.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-full bg-teal-50 text-teal-800 flex items-center justify-center font-bold text-xs">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-900">{c.fullName}</div>
                      <div className="text-xs text-slate-500">{c.phone}</div>
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                    {visits.length} visits
                  </span>
                </div>

                {can('customer.notes_view') ? (
                  c.notes && (
                    <div className="mt-3 rounded-xl bg-amber-50/70 border border-amber-100 p-2.5 text-[11px] text-amber-900">
                      {c.notes}
                    </div>
                  )
                ) : (
                  <div className="mt-3 inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <Lock className="h-3 w-3" /> Customer notes hidden for Staff role
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <button
                  onClick={() => setSelectedCustomer(c)}
                  className="font-semibold text-teal-700 hover:text-teal-800"
                >
                  View History
                </button>
                {can('customer.manage') && (
                  <button
                    onClick={() => openEdit(c)}
                    className="font-semibold text-slate-600 hover:text-slate-900"
                  >
                    Edit
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* History Modal */}
      <Modal
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        title={selectedCustomer?.fullName ?? 'Customer'}
        subtitle={selectedCustomer?.phone}
      >
        {selectedCustomer && (
          <div className="space-y-3 text-xs">
            {getCustomerBookings(selectedCustomer.id).length === 0 ? (
              <div className="text-center py-6 text-slate-400">No bookings recorded yet</div>
            ) : (
              getCustomerBookings(selectedCustomer.id).map((bk) => (
                <div
                  key={bk.id}
                  className="rounded-xl border border-slate-200 p-3 flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-slate-900">
                      {bk.services[0]?.serviceNameSnapshot}
                    </div>
                    <div className="text-slate-500">
                      {formatDateFriendly(bk.date)} · {bk.bookingReference}
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="font-bold text-slate-900">
                      {formatINR(bk.services.reduce((a, s) => a + s.priceMinorSnapshot, 0))}
                    </div>
                    <StatusBadge status={bk.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </Modal>

      {/* Add/Edit Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={formId ? 'Edit Customer' : 'Add Customer'}
        subtitle="Duplicate phone numbers within the same salon are automatically blocked"
      >
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          {formError && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Full Name *</label>
            <input
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Mobile (+91) *</label>
            <input
              required
              value={formPhone}
              onChange={(e) => setFormPhone(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          {can('customer.notes_view') && (
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Style / Skin Preferences Notes
              </label>
              <textarea
                rows={3}
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-4 py-2 font-bold text-white hover:bg-teal-800"
            >
              Save Customer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
