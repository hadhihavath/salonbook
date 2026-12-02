import React, { useMemo, useState } from 'react';
import { Search, Plus, AlertCircle } from 'lucide-react';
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
        <h1 className="text-xl font-bold text-slate-900">Customers</h1>
        {can('customer.manage') && (
          <button
            onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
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
          placeholder="Search name or mobile number..."
          className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2.5 text-xs focus:border-teal-600 focus:outline-none"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
        {filtered.map((c) => {
          const visits = getCustomerBookings(c.id);
          return (
            <div
              key={c.id}
              className="px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70"
            >
              <div className="min-w-0">
                <div className="font-semibold text-sm text-slate-900">{c.fullName}</div>
                <div className="text-xs text-slate-500">
                  {c.phone} · {visits.length} visit{visits.length === 1 ? '' : 's'}
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs shrink-0">
                <button
                  onClick={() => setSelectedCustomer(c)}
                  className="font-semibold text-teal-700 hover:text-teal-800"
                >
                  Details
                </button>
                {can('customer.manage') && (
                  <button
                    onClick={() => openEdit(c)}
                    className="font-semibold text-slate-500 hover:text-slate-900"
                  >
                    Edit
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* History & Notes Modal */}
      <Modal
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        title={selectedCustomer?.fullName ?? 'Customer'}
        subtitle={selectedCustomer?.phone}
      >
        {selectedCustomer && (
          <div className="space-y-3 text-xs">
            {can('customer.notes_view') && selectedCustomer.notes && (
              <div className="rounded-lg bg-amber-50 p-3 text-amber-900">
                <strong>Notes:</strong> {selectedCustomer.notes}
              </div>
            )}

            {getCustomerBookings(selectedCustomer.id).length === 0 ? (
              <div className="text-center py-6 text-slate-400">No bookings recorded yet</div>
            ) : (
              getCustomerBookings(selectedCustomer.id).map((bk) => (
                <div
                  key={bk.id}
                  className="rounded-lg border border-slate-200 p-3 flex items-center justify-between"
                >
                  <div>
                    <div className="font-semibold text-slate-900">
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
      >
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          {formError && (
            <div className="flex items-start gap-2 rounded-lg bg-rose-50 p-2.5 text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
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
              <label className="font-semibold text-slate-700 block mb-1">Notes</label>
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
