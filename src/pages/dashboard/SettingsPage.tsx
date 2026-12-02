import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check, ExternalLink, Plus } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { Modal } from '../../components/common/Modal';

export const SettingsPage: React.FC = () => {
  const {
    activeTenant,
    tenantBranches,
    updateTenantSettings,
    upsertBranch,
    pushToast,
  } = useDemoStore();

  const [name, setName] = useState(activeTenant.name);
  const [phone, setPhone] = useState(activeTenant.phone);
  const [slotInterval, setSlotInterval] = useState(activeTenant.policy.slotIntervalMinutes);
  const [cutoffHours, setCutoffHours] = useState(activeTenant.policy.cancellationCutoffHours);
  const [copied, setCopied] = useState(false);

  const [branchModal, setBranchModal] = useState(false);
  const [brName, setBrName] = useState('');
  const [brCity, setBrCity] = useState('Kozhikode');
  const [brAddress, setBrAddress] = useState('');
  const [brPhone, setBrPhone] = useState('');

  const bookingUrl = `${window.location.origin}/book/${activeTenant.slug}`;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateTenantSettings({
      name,
      phone,
      policy: {
        ...activeTenant.policy,
        slotIntervalMinutes: slotInterval as 10 | 15 | 30,
        cancellationCutoffHours: Number(cutoffHours) || 2,
      },
    });
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(bookingUrl);
    setCopied(true);
    pushToast('Booking URL copied', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault();
    upsertBranch({
      tenantId: activeTenant.id,
      name: brName,
      slug: brName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      phone: brPhone || activeTenant.phone,
      addressLine1: brAddress,
      city: brCity,
      district: brCity,
      state: 'Kerala',
      postalCode: '673001',
      isOnlineBookingEnabled: true,
      isActive: true,
    });
    setBranchModal(false);
    setBrName('');
    setBrAddress('');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-900">Settings</h1>

      <div className="grid gap-5 lg:grid-cols-3">
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 space-y-4 text-xs"
        >
          <h2 className="text-sm font-bold text-slate-900">Business Details</h2>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Business Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Slot Interval</label>
              <select
                value={slotInterval}
                onChange={(e) => setSlotInterval(Number(e.target.value) as 10 | 15 | 30)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value={10}>10 minutes</option>
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Cancel Notice (hrs)
              </label>
              <input
                type="number"
                min={0}
                value={cutoffHours}
                onChange={(e) => setCutoffHours(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white hover:bg-teal-800"
          >
            Save Settings
          </button>
        </form>

        <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col items-center text-center">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Booking QR Code</h2>
          <QRCodeSVG value={bookingUrl} size={132} />
          <div className="mt-3 flex gap-2 w-full">
            <button
              onClick={handleCopy}
              className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 py-2 text-xs font-semibold hover:bg-slate-50"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Link'}</span>
            </button>
            <a
              href={`/book/${activeTenant.slug}`}
              className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-teal-700 py-2 text-xs font-semibold text-white hover:bg-teal-800"
            >
              <span>Open</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Branches</h2>
          <button
            onClick={() => setBranchModal(true)}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          {tenantBranches.map((br) => (
            <div key={br.id} className="rounded-lg border border-slate-200 p-3.5">
              <div className="font-bold text-slate-900">{br.name}</div>
              <div className="text-slate-500 mt-0.5">
                {br.addressLine1}, {br.city}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal open={branchModal} onClose={() => setBranchModal(false)} title="Add Branch">
        <form onSubmit={handleAddBranch} className="space-y-3 text-xs">
          <div>
            <label className="font-semibold block mb-1">Branch Name *</label>
            <input
              required
              value={brName}
              onChange={(e) => setBrName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Address *</label>
            <input
              required
              value={brAddress}
              onChange={(e) => setBrAddress(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">City</label>
              <input
                value={brCity}
                onChange={(e) => setBrCity(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Phone</label>
              <input
                value={brPhone}
                onChange={(e) => setBrPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setBranchModal(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white">
              Create
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
