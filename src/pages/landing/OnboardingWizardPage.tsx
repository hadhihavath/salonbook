import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles, ExternalLink } from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { BusinessType, Tenant } from '../../types/domain';

export const OnboardingWizardPage: React.FC = () => {
  const navigate = useNavigate();
  const { createOnboardingTenant } = useDemoStore();

  const [step, setStep] = useState(1);
  const [name, setName] = useState('Travancore Grooming Lounge');
  const [businessType, setBusinessType] = useState<BusinessType>('both');
  const [city, setCity] = useState('Thiruvananthapuram');
  const [phone, setPhone] = useState('9847055443');
  const [serviceName, setServiceName] = useState('Signature Haircut & Styling');
  const [servicePrice, setServicePrice] = useState(300);
  const [serviceDuration, setServiceDuration] = useState(30);
  const [staffName, setStaffName] = useState('Kiran Varma');
  const [createdTenant, setCreatedTenant] = useState<Tenant | null>(null);

  const handleFinish = () => {
    const t = createOnboardingTenant({
      name: name.trim() || 'My Kerala Salon',
      businessType,
      city: city.trim() || 'Kochi',
      phone,
      serviceName: serviceName.trim() || 'Haircut',
      servicePriceRupees: Number(servicePrice) || 250,
      serviceDuration: Number(serviceDuration) || 30,
      staffName: staffName.trim() || 'Lead Stylist',
    });
    setCreatedTenant(t);
    setStep(4);
  };

  const bookingUrl = createdTenant
    ? `${window.location.origin}/book/${createdTenant.slug}`
    : '';

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="mx-auto max-w-xl">
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Website
        </button>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Step {step} of 4
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                {step === 1 && 'Tell us about your shop'}
                {step === 2 && 'Add your first service'}
                {step === 3 && 'Add your first staff member'}
                {step === 4 && 'Your Salon is Live!'}
              </h1>
            </div>
            <Sparkles className="h-6 w-6 text-teal-600" />
          </div>

          {/* Progress Bar */}
          <div className="grid grid-cols-4 gap-2 mb-6">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full ${s <= step ? 'bg-teal-700' : 'bg-slate-200'}`}
              />
            ))}
          </div>

          {step === 1 && (
            <div className="space-y-4 text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Business Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 focus:border-teal-600 focus:outline-none"
                  placeholder="e.g., Malabar Cuts"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Business Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['barber', 'Barber Shop'],
                      ['salon', 'Beauty Salon'],
                      ['both', 'Unisex / Both'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      type="button"
                      key={val}
                      onClick={() => setBusinessType(val)}
                      className={`rounded-xl border py-2.5 px-2 text-xs font-semibold transition ${
                        businessType === val
                          ? 'border-teal-700 bg-teal-50 text-teal-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">City (Kerala)</label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mobile Number</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800"
                >
                  <span>Next: First Service</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Service Name</label>
                <input
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Price (₹ INR)</label>
                  <input
                    type="number"
                    min={0}
                    value={servicePrice}
                    onChange={(e) => setServicePrice(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Duration (mins)</label>
                  <select
                    value={serviceDuration}
                    onChange={(e) => setServiceDuration(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 focus:border-teal-600 focus:outline-none"
                  >
                    {[15, 30, 45, 60, 90, 120].map((m) => (
                      <option key={m} value={m}>
                        {m} minutes
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-between">
                <button
                  onClick={() => setStep(1)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 font-semibold text-slate-700"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800"
                >
                  <span>Next: Staff Setup</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  First Stylist / Barber Name
                </label>
                <input
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div className="rounded-xl bg-teal-50 border border-teal-200 p-3.5 text-xs text-teal-900">
                Default shift (9:30 AM – 9:00 PM IST, 7 days) and your first branch in{' '}
                <strong>{city}</strong> will be configured automatically. You can customise them
                anytime inside the dashboard.
              </div>

              <div className="pt-2 flex justify-between">
                <button
                  onClick={() => setStep(2)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 font-semibold text-slate-700"
                >
                  Back
                </button>
                <button
                  onClick={handleFinish}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800"
                >
                  <span>Activate 14-Day Trial & Launch</span>
                  <CheckCircle2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 4 && createdTenant && (
            <div className="text-center space-y-5">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">{createdTenant.name}</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Your public booking website and QR code are ready to share with customers!
                </p>
              </div>

              <div className="inline-flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <QRCodeSVG value={bookingUrl} size={136} />
                <span className="mt-2 font-mono text-[11px] text-slate-600 break-all">
                  {bookingUrl}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="flex-1 rounded-xl bg-teal-700 py-3 px-4 text-sm font-bold text-white hover:bg-teal-800"
                >
                  Go to Owner Dashboard
                </button>
                <button
                  onClick={() => navigate(`/book/${createdTenant.slug}`)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-3 px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <span>View Booking Page</span>
                  <ExternalLink className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
