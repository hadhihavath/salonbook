import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DemoStoreProvider } from './context/DemoStoreContext';
import { ToastStack } from './components/layout/ToastStack';
import { DemoPresenterBar } from './components/layout/DemoPresenterBar';
import { DashboardShell } from './components/layout/DashboardShell';
import { LandingPage } from './pages/landing/LandingPage';
import { OnboardingWizardPage } from './pages/landing/OnboardingWizardPage';
import { PublicBookingPage } from './pages/public/PublicBookingPage';
import { OverviewPage } from './pages/dashboard/OverviewPage';
import { CalendarPage } from './pages/dashboard/CalendarPage';
import { WalkInQueuePage } from './pages/dashboard/WalkInQueuePage';
import { BookingsPage } from './pages/dashboard/BookingsPage';
import { CustomersPage } from './pages/dashboard/CustomersPage';
import { ServicesPage } from './pages/dashboard/ServicesPage';
import { StaffPage } from './pages/dashboard/StaffPage';
import { ShiftsPage } from './pages/dashboard/ShiftsPage';
import { PaymentsPage } from './pages/dashboard/PaymentsPage';
import { ReportsPage } from './pages/dashboard/ReportsPage';
import { SettingsPage } from './pages/dashboard/SettingsPage';
import { SubscriptionPage } from './pages/dashboard/SubscriptionPage';
import { SuperAdminPage } from './pages/admin/SuperAdminPage';

export function App() {
  return (
    <DemoStoreProvider>
      <BrowserRouter>
        <ToastStack />
        <DemoPresenterBar />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/onboarding" element={<OnboardingWizardPage />} />
          <Route path="/book/:slug" element={<PublicBookingPage />} />
          <Route path="/admin" element={<SuperAdminPage />} />

          <Route path="/dashboard" element={<DashboardShell />}>
            <Route index element={<OverviewPage />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="queue" element={<WalkInQueuePage />} />
            <Route path="bookings" element={<BookingsPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="services" element={<ServicesPage />} />
            <Route path="staff" element={<StaffPage />} />
            <Route path="shifts" element={<ShiftsPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="subscription" element={<SubscriptionPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </DemoStoreProvider>
  );
}

export default App;
