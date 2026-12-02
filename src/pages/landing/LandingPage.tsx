import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  Users,
  Scissors,
  CreditCard,
  Smartphone,
  ShieldCheck,
  ArrowRight,
  Check,
  Sparkles,
  Store,
  ListOrdered,
  ExternalLink,
  BarChart3,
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

  const handleOpenAdmin = () => {
    switchRole('super_admin');
    navigate('/admin');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 font-bold text-white shadow-xs">
              C
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Chairly
              </span>
              <span className="ml-2 hidden sm:inline-block rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800 border border-teal-200">
                Live Interactive Demo
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#demos" className="hover:text-teal-700 transition">
              Live Demos
            </a>
            <a href="#features" className="hover:text-teal-700 transition">
              Features
            </a>
            <a href="#pricing" className="hover:text-teal-700 transition">
              Pricing
            </a>
            <button
              onClick={() => navigate('/onboarding')}
              className="hover:text-teal-700 transition"
            >
              Try Onboarding
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(`/book/${activeTenant.slug}`)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              <span>Booking Website</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-teal-800 transition"
            >
              <span>Open Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/70 via-white to-white pt-12 pb-16 sm:pt-16 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-teal-800 shadow-xs mb-6">
              <Sparkles className="h-3.5 w-3.5 text-teal-600" />
              <span>Built for Beauty Salons & Barber Shops across Kerala & India</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
              Zero Double-Bookings. Faster Walk-ins.{' '}
              <span className="text-teal-700">Complete Daily Control.</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed">
              Give your customers a branded online booking link, manage walk-in queues at the front
              desk, track staff shifts, and reconcile Cash, UPI & Card collections — all in one
              mobile-friendly PWA starting at <strong className="text-slate-900">₹799/month</strong>.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => handleOpenDashboard(state.activeTenantId)}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-sm font-bold text-white shadow-md hover:bg-teal-800 transition"
              >
                <span>Launch Business Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => navigate(`/book/${activeTenant.slug}`)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 shadow-xs hover:bg-slate-50 transition"
              >
                <CalendarCheck className="h-4 w-4 text-teal-700" />
                <span>Try Customer Booking Page</span>
              </button>
              <button
                onClick={() => navigate('/onboarding')}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white hover:bg-slate-800 transition"
              >
                <span>Test 2-Min Owner Setup</span>
              </button>
            </div>
          </div>

          {/* Interactive Sample Business Showcase Cards */}
          <div id="demos" className="mt-14 grid gap-6 md:grid-cols-2">
            {/* Barber Shop Demo */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
                    <Scissors className="h-3.5 w-3.5" /> Barber Shop Sample
                  </span>
                  <h3 className="mt-3 text-xl font-bold text-slate-900">
                    Malabar Cuts & Grooming Studio
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Kozhikode · 2 Branches · 4 Barbers · Active Pro Plan
                  </p>
                </div>
                <div className="h-12 w-12 rounded-xl bg-teal-700 text-white flex items-center justify-center font-bold text-lg shrink-0">
                  MC
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Includes fades, royal shaves, groom packages, live walk-in waiting queue, and split Cash/UPI payments.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  onClick={() => handleOpenDashboard('ten_malabar')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  Open Owner Dashboard
                </button>
                <button
                  onClick={() => handleOpenBooking('malabar-cuts', 'ten_malabar')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <span>Customer Booking Link</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Beauty Salon Demo */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-800">
                    <Sparkles className="h-3.5 w-3.5" /> Beauty Salon Sample
                  </span>
                  <h3 className="mt-3 text-xl font-bold text-slate-900">
                    AURA Beauty & Bridal Lounge
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Kochi · 2 Branches · 4 Stylists · 14-Day Free Trial
                  </p>
                </div>
                <div className="h-12 w-12 rounded-xl bg-rose-800 text-white flex items-center justify-center font-bold text-lg shrink-0">
                  AB
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Includes hair colour, Hydra facials, Rica waxing, bridal trials, buffer-time scheduling, and customer notes.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  onClick={() => handleOpenDashboard('ten_aura')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-800 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-900"
                >
                  Open Owner Dashboard
                </button>
                <button
                  onClick={() => handleOpenBooking('aura-lounge', 'ten_aura')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <span>Customer Booking Link</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Direct Function Surface Shortcuts */}
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              onClick={() => navigate('/dashboard/calendar')}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left hover:border-teal-300 transition"
            >
              <CalendarCheck className="h-5 w-5 text-teal-700 shrink-0" />
              <div>
                <div className="text-xs font-bold text-slate-900">Day & Week Calendar</div>
                <div className="text-[11px] text-slate-500">Conflict-safe slot grid</div>
              </div>
            </button>
            <button
              onClick={() => navigate('/dashboard/queue')}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left hover:border-teal-300 transition"
            >
              <ListOrdered className="h-5 w-5 text-amber-600 shrink-0" />
              <div>
                <div className="text-xs font-bold text-slate-900">Walk-in Queue</div>
                <div className="text-[11px] text-slate-500">Call next & assign barber</div>
              </div>
            </button>
            <button
              onClick={() => navigate('/dashboard/reports')}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left hover:border-teal-300 transition"
            >
              <BarChart3 className="h-5 w-5 text-sky-700 shrink-0" />
              <div>
                <div className="text-xs font-bold text-slate-900">Daily Collections</div>
                <div className="text-[11px] text-slate-500">Cash, UPI & Card split</div>
              </div>
            </button>
            <button
              onClick={handleOpenAdmin}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-900 p-3.5 text-left text-white hover:bg-slate-800 transition"
            >
              <ShieldCheck className="h-5 w-5 text-teal-400 shrink-0" />
              <div>
                <div className="text-xs font-bold">Super Admin Console</div>
                <div className="text-[11px] text-slate-300">SaaS tenants & audit logs</div>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section id="features" className="py-16 bg-slate-50 border-y border-slate-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Everything a Modern Salon or Barber Shop Needs
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Simple enough for a single-chair barber shop, structured enough for multi-branch salons.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: CalendarCheck,
                title: '24/7 Online Booking Link',
                desc: 'Share salon.hadhihavath.in/book/your-shop on WhatsApp & Instagram. Customers book without downloading any app.',
              },
              {
                icon: ShieldCheck,
                title: 'Zero Double-Booking Engine',
                desc: 'Calculates live slots from staff shifts, lunch breaks, leaves, and service buffer times with overlap conflict checks.',
              },
              {
                icon: ListOrdered,
                title: 'Fast Walk-in Queue Board',
                desc: 'Add walk-ins in 3 clicks, call next customer, assign free staff, and convert queue entries into completed bills.',
              },
              {
                icon: CreditCard,
                title: 'Cash, UPI & Card Receipts',
                desc: 'Record full or partial payments, track unpaid balances, and print clean shop receipts with exact method splits.',
              },
              {
                icon: Users,
                title: 'Customer CRM & Staff Roles',
                desc: 'Automatic mobile number deduplication, visit history, restricted staff notes, and role-based permissions.',
              },
              {
                icon: Smartphone,
                title: 'Installable PWA for Any Phone',
                desc: 'Runs smoothly on Android phones, reception tablets, and desktops with Add-to-Home-Screen support.',
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3.5 text-base font-bold text-slate-900">{f.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-16 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Simple, Predictable Pricing
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Start with a 14-day free trial. No setup fee, no per-booking commission.
          </p>

          <div className="mt-8 mx-auto max-w-md rounded-3xl border-2 border-teal-700 bg-white p-7 text-left shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  Launch Plan
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 mt-0.5">Chairly Pro</h3>
              </div>
              <div className="text-right">
                <div className="text-3xl font-extrabold text-slate-900">₹799</div>
                <div className="text-xs text-slate-500">per business / month</div>
              </div>
            </div>

            <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
              {[
                'Custom public booking website & QR code',
                'Unlimited online bookings & walk-in queue',
                'Up to 5 staff accounts with shift & break management',
                'Day/week calendar & conflict protection',
                'Cash, UPI & card payment recording + receipts',
                'Customer history & daily collection reports',
                'Installable PWA on mobile, tablet & desktop',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-col sm:flex-row gap-2.5">
              <button
                onClick={() => navigate('/onboarding')}
                className="flex-1 rounded-xl bg-teal-700 py-3 px-4 text-sm font-bold text-white hover:bg-teal-800 transition"
              >
                Start 14-Day Free Trial Demo
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="rounded-xl border border-slate-200 py-3 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Explore Dashboard
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-50 py-8 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <Store className="h-4 w-4 text-teal-700" />
            <span>Chairly Demo Environment · salon.hadhihavath.in</span>
          </div>
          <div>Use the floating Demo Controls button (bottom-right) to switch businesses, roles, or reset data.</div>
        </div>
      </footer>
    </div>
  );
};
