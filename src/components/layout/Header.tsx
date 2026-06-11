import { Menu, Search, Bell, Calendar, Users, Receipt, X } from 'lucide-react';
import { useStore } from '@/hooks/useStore';
import { useState } from 'react';

const pageNames: Record<string, string> = {
  dashboard: 'Dashboard',
  patients: 'Patients',
  'patient-detail': 'Patient Details',
  appointments: 'Appointments',
  calendar: 'Calendar',
  treatments: 'Treatments',
  'dental-chart': 'Dental Chart',
  billing: 'Billing & Invoices',
  documents: 'Documents',
  reports: 'Reports',
  import: 'Import Data',
  settings: 'Settings',
  staff: 'Staff Management',
  'audit-logs': 'Activity Logs',
};

export function Header() {
  const s = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  const searchResults = searchQuery.length > 1
    ? s.patients.filter(p =>
        `${p.firstName} ${p.lastName} ${p.patientId} ${p.mobile}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  // Generate notifications from data
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAppointments = s.appointments.filter(a => a.date === todayStr && (a.status === 'scheduled' || a.status === 'confirmed'));
  const unpaidInvoices = s.invoices.filter(i => i.paymentStatus === 'unpaid');
  const newPatients = s.patients.filter(p => {
    const created = new Date(p.createdAt);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= 7;
  });

  const notifications = [
    ...(todayAppointments.length > 0 ? [{
      id: 'apt-today',
      icon: <Calendar size={16} className="text-blue-500" />,
      title: `${todayAppointments.length} appointment${todayAppointments.length > 1 ? 's' : ''} today`,
      desc: todayAppointments.slice(0, 2).map(a => `${a.patientName} at ${a.time}`).join(', '),
      action: () => s.navigate('calendar'),
    }] : []),
    ...(unpaidInvoices.length > 0 ? [{
      id: 'unpaid',
      icon: <Receipt size={16} className="text-red-500" />,
      title: `${unpaidInvoices.length} unpaid invoice${unpaidInvoices.length > 1 ? 's' : ''}`,
      desc: `₹${unpaidInvoices.reduce((sum, i) => sum + i.dueAmount, 0).toLocaleString()} outstanding`,
      action: () => s.navigate('billing'),
    }] : []),
    ...(newPatients.length > 0 ? [{
      id: 'new-patients',
      icon: <Users size={16} className="text-emerald-500" />,
      title: `${newPatients.length} new patient${newPatients.length > 1 ? 's' : ''} this week`,
      desc: newPatients.slice(0, 2).map(p => `${p.firstName} ${p.lastName}`).join(', '),
      action: () => s.navigate('patients'),
    }] : []),
  ];

  const notifCount = notifications.length;

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-surface-900/80 backdrop-blur-xl border-b border-surface-200 dark:border-surface-700">
      <div className="flex items-center justify-between px-4 lg:px-8 h-16">
        <div className="flex items-center gap-4">
          <button
            onClick={() => s.toggleSidebar()}
            className="lg:hidden p-2 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-500"
          >
            <Menu size={22} />
          </button>
          <h2 className="text-xl font-semibold text-surface-900 dark:text-white">
            {pageNames[s.currentPage] || 'Dashboard'}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            <button
              onClick={() => { setSearchOpen(!searchOpen); setNotifOpen(false); }}
              className="p-2 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-500"
            >
              <Search size={20} />
            </button>
            {searchOpen && (
              <div className="absolute right-0 top-12 w-80 bg-white dark:bg-surface-800 rounded-2xl shadow-2xl border border-surface-200 dark:border-surface-700 animate-scale-in">
                <div className="p-3">
                  <input
                    autoFocus
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search patients..."
                    className="w-full px-4 py-2.5 rounded-xl bg-surface-50 dark:bg-surface-700 text-surface-900 dark:text-white placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  />
                </div>
                {searchResults.length > 0 && (
                  <div className="border-t border-surface-200 dark:border-surface-700 py-2">
                    {searchResults.map(p => (
                      <button
                        key={p.id}
                        onClick={() => {
                          s.navigate('patient-detail', p.id);
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 hover:bg-surface-50 dark:hover:bg-surface-700 text-left"
                      >
                        <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-700 dark:text-primary-400 text-sm font-medium overflow-hidden">
                          {p.photo ? <img src={p.photo} alt="" className="w-full h-full object-cover" /> : p.firstName[0]}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-surface-900 dark:text-white">
                            {p.firstName} {p.lastName}
                          </p>
                          <p className="text-xs text-surface-500">{p.patientId} · {p.mobile}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                {searchQuery.length > 1 && searchResults.length === 0 && (
                  <div className="px-4 py-6 text-center text-sm text-surface-500">
                    No patients found
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => { setNotifOpen(!notifOpen); setSearchOpen(false); }}
              className="relative p-2 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 text-surface-500"
            >
              <Bell size={20} />
              {notifCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {notifCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <div className="absolute right-0 top-12 w-80 bg-white dark:bg-surface-800 rounded-2xl shadow-2xl border border-surface-200 dark:border-surface-700 animate-scale-in overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-surface-200 dark:border-surface-700">
                  <h3 className="font-semibold text-surface-900 dark:text-white">Notifications</h3>
                  <button onClick={() => setNotifOpen(false)} className="p-1 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400">
                    <X size={16} />
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <Bell size={32} className="mx-auto text-surface-300 dark:text-surface-600 mb-2" />
                    <p className="text-sm text-surface-500">No notifications</p>
                  </div>
                ) : (
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.map(n => (
                      <button
                        key={n.id}
                        onClick={() => { n.action(); setNotifOpen(false); }}
                        className="w-full flex items-start gap-3 px-4 py-3 hover:bg-surface-50 dark:hover:bg-surface-700 text-left border-b border-surface-100 dark:border-surface-700 last:border-0"
                      >
                        <div className="w-8 h-8 rounded-full bg-surface-100 dark:bg-surface-700 flex items-center justify-center shrink-0">
                          {n.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-surface-900 dark:text-white">{n.title}</p>
                          <p className="text-xs text-surface-500 truncate">{n.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
