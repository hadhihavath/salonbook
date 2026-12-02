import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  ListOrdered,
  ClipboardList,
  Users,
  Scissors,
  UserCheck,
  Clock,
  CreditCard,
  BarChart3,
  Settings,
  Receipt,
  Menu,
  X,
  ExternalLink,
  WifiOff,
  Download,
  ShieldAlert,
} from 'lucide-react';
import { useDemoStore } from '../../context/DemoStoreContext';
import { PermissionCode } from '../../types/domain';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: PermissionCode;
  end?: boolean;
  badge?: number;
}

export const DashboardShell: React.FC = () => {
  const { activeTenant, tenantQueue, can } = useDemoStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [installPrompt, setInstallPrompt] = useState<Event | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  const waitingCount = tenantQueue.filter(
    (q) => q.status === 'waiting' || q.status === 'called',
  ).length;

  const navItems: NavItem[] = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/dashboard/calendar', label: 'Calendar', icon: CalendarDays },
    {
      to: '/dashboard/queue',
      label: 'Walk-in Queue',
      icon: ListOrdered,
      badge: waitingCount > 0 ? waitingCount : undefined,
    },
    { to: '/dashboard/bookings', label: 'Bookings', icon: ClipboardList },
    { to: '/dashboard/customers', label: 'Customers', icon: Users, permission: 'customer.view' },
    { to: '/dashboard/services', label: 'Services', icon: Scissors, permission: 'service.manage' },
    { to: '/dashboard/staff', label: 'Staff', icon: UserCheck, permission: 'staff.manage' },
    {
      to: '/dashboard/shifts',
      label: 'Shifts & Leave',
      icon: Clock,
      permission: 'schedule.manage',
    },
    { to: '/dashboard/payments', label: 'Payments', icon: CreditCard, permission: 'payment.view' },
    { to: '/dashboard/reports', label: 'Reports', icon: BarChart3, permission: 'report.view' },
    {
      to: '/dashboard/settings',
      label: 'Settings',
      icon: Settings,
      permission: 'business.manage',
    },
    {
      to: '/dashboard/subscription',
      label: 'Subscription',
      icon: Receipt,
      permission: 'subscription.manage',
    },
  ];

  const visibleNav = navItems.filter((item) => !item.permission || can(item.permission));

  const triggerInstall = async () => {
    if (!installPrompt) return;
    const promptEvent = installPrompt as unknown as { prompt: () => Promise<void> };
    await promptEvent.prompt();
    setInstallPrompt(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/35 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 h-14 border-b border-slate-100">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-left"
          >
            <div className="h-7 w-7 rounded-lg bg-teal-700 flex items-center justify-center text-white text-xs font-bold">
              C
            </div>
            <span className="text-sm font-bold text-slate-900">Chairly</span>
          </button>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                    isActive
                      ? 'bg-teal-50 text-teal-800 font-semibold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}

          {can('platform.admin') && (
            <NavLink
              to="/admin"
              className="mt-2 flex items-center gap-2.5 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <ShieldAlert className="h-4 w-4 text-teal-400" />
              <span>Super Admin</span>
            </NavLink>
          )}
        </nav>

        <div className="p-3 border-t border-slate-100">
          <button
            onClick={() => navigate(`/book/${activeTenant.slug}`)}
            className="w-full flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <span>Booking Page</span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-bold text-slate-900 truncate">
              {activeTenant.name}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {installPrompt && (
              <button
                onClick={triggerInstall}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Install App</span>
              </button>
            )}

            {!isOnline && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-medium text-amber-800">
                <WifiOff className="h-3.5 w-3.5" />
                Offline (Read-only)
              </span>
            )}

            <button
              onClick={() => navigate('/')}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Website
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto pb-24">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
