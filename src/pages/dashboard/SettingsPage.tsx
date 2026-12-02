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
  const [tagline, setTagline] = useState(activeTenant.tagline);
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
      tagline,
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
    pushToast('Booking URL copied to clipboard', 'success');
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
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          Business Settings & Branches
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure public booking page, slot interval policies, and store locations
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile & Policies */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 space-y-4 text-xs"
        >
          <h2 className="text-sm font-bold text-slate-900">Business Profile & Booking Policy</h2>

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
              <label className="font-semibold text-slate-700 block mb-1">Contact Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Public Tagline</label>
            <input
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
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
                Cancellation Cutoff (hrs)
              </label>
              <input
                type="number"
                min={0}
                value={cutoffHours}
                onChange={(e) => setCutoffHours(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Timezone</label>
              <input
                disabled
                value={activeTenant.timezone}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-teal-700 px-5 py-2.5 font-bold text-white hover:bg-teal-800"
          >
            Save Settings
          </button>
        </form>

        {/* Public Booking QR Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col items-center text-center">
          <h2 className="text-sm font-bold text-slate-900">Shareable Booking QR</h2>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Print at reception desk or share on WhatsApp
          </p>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <QRCodeSVG value={bookingUrl} size={140} />
          </div>
          <div className="mt-3 w-full rounded-lg bg-slate-100 px-2.5 py-1.5 font-mono text-[11px] text-slate-700 truncate">
            {bookingUrl}
          </div>
          <div className="mt-3 flex gap-2 w-full">
            <button
              onClick={handleCopy}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold hover:bg-slate-50"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Link'}</span>
            </button>
            <a
              href={`/book/${activeTenant.slug}`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 py-2 text-xs font-bold text-white hover:bg-teal-800"
            >
              <span>Open</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Branches */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Branches ({tenantBranches.length})</h2>
          <button
            onClick={() => setBranchModal(true)}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" /> Add Branch
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          {tenantBranches.map((br) => (
            <div
              key={br.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900">{br.name}</span>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  Online Booking On
                </span>
              </div>
              <div className="text-slate-600">
                {br.addressLine1}, {br.city}, {br.state} – {br.postalCode}
              </div>
              <div className="text-slate-500">{br.phone}</div>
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
              placeholder="e.g., Mavoor Road Studio"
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
            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-4 py-2 font-bold text-white"
            >
              Create Branch
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
