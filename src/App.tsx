import React from 'react';
import { useStore } from '@/hooks/useStore';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { ToastContainer } from '@/components/ui/Toast';
import { LoginPage } from '@/pages/Login';
import { DashboardPage } from '@/pages/Dashboard';
import { PatientsPage } from '@/pages/Patients';
import { PatientDetailPage } from '@/pages/PatientDetail';
import { AppointmentsPage } from '@/pages/Appointments';
import { CalendarPage } from '@/pages/CalendarPage';
import { TreatmentsPage } from '@/pages/Treatments';
import { DentalChartPage } from '@/pages/DentalChart';
import { BillingPage } from '@/pages/Billing';
import { DocumentsPage } from '@/pages/Documents';
import { ReportsPage } from '@/pages/Reports';
import { ImportWizardPage } from '@/pages/ImportWizard';
import { StaffPage } from '@/pages/Staff';
import { AuditLogsPage } from '@/pages/AuditLogs';
import { SettingsPage } from '@/pages/Settings';
import { cn } from '@/utils/cn';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-8">
          <div className="max-w-md text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h1>
            <p className="text-gray-500 mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="px-6 py-3 bg-teal-600 text-white rounded-xl font-medium hover:bg-teal-700"
            >
              Reset &amp; Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function PageRenderer() {
  const s = useStore();

  switch (s.currentPage) {
    case 'dashboard': return <DashboardPage />;
    case 'patients': return <PatientsPage />;
    case 'patient-detail': return <PatientDetailPage />;
    case 'appointments': return <AppointmentsPage />;
    case 'calendar': return <CalendarPage />;
    case 'treatments': return <TreatmentsPage />;
    case 'dental-chart': return <DentalChartPage />;
    case 'billing': return <BillingPage />;
    case 'documents': return <DocumentsPage />;
    case 'reports': return <ReportsPage />;
    case 'import': return <ImportWizardPage />;
    case 'staff': return <StaffPage />;
    case 'audit-logs': return <AuditLogsPage />;
    case 'settings': return <SettingsPage />;
    default: return <DashboardPage />;
  }
}

function AppLayout() {
  return (
    <div className="flex h-full">
      <Sidebar />
      <div className="flex-1 lg:ml-72 min-h-screen bg-surface-50 dark:bg-surface-900">
        <Header />
        <main className="p-4 lg:p-8">
          <PageRenderer />
        </main>
      </div>
    </div>
  );
}

function AppRoot() {
  const s = useStore();

  if (!s.currentUser) {
    return <LoginPage />;
  }

  return <AppLayout />;
}

export default function App() {
  const s = useStore();

  return (
    <ErrorBoundary>
      <div className={cn(s.darkMode && 'dark')}>
        <div className="min-h-screen bg-surface-50 dark:bg-surface-900 text-surface-900 dark:text-white">
          <AppRoot />
          <ToastContainer />
        </div>
      </div>
    </ErrorBoundary>
  );
}
