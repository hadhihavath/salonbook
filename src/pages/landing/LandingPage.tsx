import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  ListOrdered,
  CreditCard,
  ArrowRight,
  Check,
  ExternalLink,
} from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, activeTenant, switchTenant, switchRole } = useDemoStore();

  const handleOpenBooking = (slug: string, tenantId: string) => {
    switchTenant(tenantId);
    navigate(`/book/${slug}`);
  };

  const handleOpenDashboard = (tenantId: string) => {
    switchTenant(tenantId);
    switchRole('owner');
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-sm font-bold text-white">
              C
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">Chairly</span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#demos" className="hover:text-slate-900">
              Demos
            </a>
            <a href="#features" className="hover:text-slate-900">
              Features
            </a>
            <a href="#pricing" className="hover:text-slate-900">
              Pricing
            </a>
            <button onClick={() => navigate('/onboarding')} className="hover:text-slate-900">
              Onboarding
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate(`/book/${activeTenant.slug}`)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Booking Page
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-teal-800"
            >
              <span>Open Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-14 pb-16 sm:pt-20 sm:pb-24 px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Simple booking & desk management for salons and barber shops
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-500 max-w-2xl mx-auto">
            Online customer bookings, walk-in queues, staff schedules, and Cash/UPI payments in one
            fast web app — ₹799/month.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => handleOpenDashboard(state.activeTenantId)}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 transition"
            >
              <span>Launch Demo Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => navigate(`/book/${activeTenant.slug}`)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition"
            >
              <span>Try Booking Website</span>
              <ExternalLink className="h-4 w-4 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Clean Sample Switcher Cards */}
        <div id="demos" className="mx-auto max-w-4xl mt-14 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="text-xs font-semibold text-teal-700">Barber Shop Sample · Kozhikode</div>
            <h3 className="mt-1 text-lg font-bold text-slate-900">
              Malabar Cuts & Grooming Studio
            </h3>
            <div className="mt-5 flex gap-2.5">
              <button
                onClick={() => handleOpenDashboard('ten_malabar')}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Dashboard
              </button>
              <button
                onClick={() => handleOpenBooking('malabar-cuts', 'ten_malabar')}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Booking Link
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="text-xs font-semibold text-rose-700">Beauty Salon Sample · Kochi</div>
            <h3 className="mt-1 text-lg font-bold text-slate-900">
              AURA Beauty & Bridal Lounge
            </h3>
            <div className="mt-5 flex gap-2.5">
              <button
                onClick={() => handleOpenDashboard('ten_aura')}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Dashboard
              </button>
              <button
                onClick={() => handleOpenBooking('aura-lounge', 'ten_aura')}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Booking Link
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section id="features" className="py-16 bg-slate-50/70 border-y border-slate-100 px-4 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6">
              <CalendarCheck className="h-5 w-5 text-teal-700" />
              <h3 className="mt-3 text-base font-bold text-slate-900">Online Booking</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                Branded booking link with live staff availability and zero double-bookings.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200/80 p-6">
              <ListOrdered className="h-5 w-5 text-teal-700" />
              <h3 className="mt-3 text-base font-bold text-slate-900">Walk-in Queue</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                Register walk-ins in seconds, call next, and assign available chairs cleanly.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200/80 p-6">
              <CreditCard className="h-5 w-5 text-teal-700" />
              <h3 className="mt-3 text-base font-bold text-slate-900">Daily Collections</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                Record Cash, UPI, and Card payments with clear receipts and daily totals.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-7">
          <div className="flex items-baseline justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Chairly Pro</h2>
              <p className="text-xs text-slate-500 mt-0.5">14-day free trial included</p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-extrabold text-slate-900">₹799</span>
              <span className="text-xs text-slate-500">/mo</span>
            </div>
          </div>

          <ul className="mt-6 space-y-2.5 text-sm text-slate-600">
            {[
              'Public booking website & QR code',
              'Walk-in queue & staff calendar',
              'Up to 5 staff accounts',
              'Cash, UPI & card payment receipts',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-teal-700 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <button
            onClick={() => navigate('/onboarding')}
            className="mt-7 w-full rounded-xl bg-teal-700 py-3 text-sm font-semibold text-white hover:bg-teal-800 transition"
          >
            Try Owner Setup Wizard
          </button>
        </div>
      </section>

      <footer className="border-t border-slate-100 py-6 text-center text-xs text-slate-400">
        Chairly Demo · salon.hadhihavath.in
      </footer>
    </div>
  );
};
