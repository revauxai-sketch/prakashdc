import {
  LayoutDashboard, Users, Calendar, CalendarDays, Stethoscope,
  FileText, Receipt, BarChart3, Upload, Settings, Shield, Activity,
  LogOut, Moon, Sun, X
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useStore } from '@/hooks/useStore';
import type { Page } from '@/types';

interface NavItem {
  id: Page;
  label: string;
  icon: React.ReactNode;
  roles?: string[];
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { id: 'patients', label: 'Patients', icon: <Users size={20} /> },
  { id: 'appointments', label: 'Appointments', icon: <Calendar size={20} /> },
  { id: 'calendar', label: 'Calendar', icon: <CalendarDays size={20} /> },
  { id: 'treatments', label: 'Treatments', icon: <Stethoscope size={20} /> },
  { id: 'dental-chart', label: 'Dental Chart', icon: <FileText size={20} /> },
  { id: 'billing', label: 'Billing', icon: <Receipt size={20} /> },
  { id: 'documents', label: 'Documents', icon: <FileText size={20} /> },
  { id: 'reports', label: 'Reports', icon: <BarChart3 size={20} /> },
  { id: 'import', label: 'Import Data', icon: <Upload size={20} />, roles: ['super_admin'] },
  { id: 'staff', label: 'Staff', icon: <Shield size={20} />, roles: ['super_admin'] },
  { id: 'audit-logs', label: 'Activity Logs', icon: <Activity size={20} />, roles: ['super_admin'] },
  { id: 'settings', label: 'Settings', icon: <Settings size={20} />, roles: ['super_admin'] },
];

export function Sidebar() {
  const s = useStore();

  const filteredNav = navItems.filter(item =>
    !item.roles || (s.currentUser && item.roles.includes(s.currentUser.role))
  );

  return (
    <>
      {/* Mobile overlay */}
      {s.sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => s.toggleSidebar()}
        />
      )}

      <aside className={cn(
        'fixed left-0 top-0 h-full w-72 bg-white dark:bg-surface-900 border-r border-surface-200 dark:border-surface-700',
        'flex flex-col z-50 transition-transform duration-300',
        'lg:translate-x-0',
        s.sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-surface-200 dark:border-surface-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
              <span className="text-white font-bold text-lg">D</span>
            </div>
            <div>
              <h1 className="font-bold text-surface-900 dark:text-white text-lg leading-none">DentaFlow</h1>
              <p className="text-xs text-surface-500 dark:text-surface-400">Clinic Manager</p>
            </div>
          </div>
          <button onClick={() => s.toggleSidebar()} className="lg:hidden p-1 text-surface-500 hover:text-surface-700">
            <X size={20} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {filteredNav.map(item => (
            <button
              key={item.id}
              onClick={() => s.navigate(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                s.currentPage === item.id
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400'
                  : 'text-surface-600 dark:text-surface-400 hover:bg-surface-50 dark:hover:bg-surface-800 hover:text-surface-900 dark:hover:text-white'
              )}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        {/* Bottom */}
        <div className="border-t border-surface-200 dark:border-surface-700 p-4 space-y-3">
          <button
            onClick={() => s.toggleDarkMode()}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-surface-600 dark:text-surface-400 hover:bg-surface-50 dark:hover:bg-surface-800 transition-all"
          >
            {s.darkMode ? <Sun size={20} /> : <Moon size={20} />}
            {s.darkMode ? 'Light Mode' : 'Dark Mode'}
          </button>

          <div className="flex items-center gap-3 px-4">
            <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-700 dark:text-primary-400 font-semibold text-sm">
              {s.currentUser?.name?.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-surface-900 dark:text-white truncate">{s.currentUser?.name}</p>
              <p className="text-xs text-surface-500 capitalize">{s.currentUser?.role?.replace('_', ' ')}</p>
            </div>
            <button onClick={() => s.logout()} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-surface-400 hover:text-red-600">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
