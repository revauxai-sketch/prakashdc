import { useStore } from '@/hooks/useStore';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import {
  Calendar, Users, DollarSign, TrendingUp, Clock,
  UserPlus, ArrowUpRight, Activity
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';

const statusBadge = (status: string) => {
  const map: Record<string, 'success' | 'info' | 'warning' | 'danger' | 'default'> = {
    scheduled: 'info', confirmed: 'success', completed: 'default',
    cancelled: 'danger', no_show: 'warning',
  };
  return map[status] || 'default';
};

export function DashboardPage() {
  const s = useStore();
  const stats = s.getDashboardStats();
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrowStr = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().split('T')[0]; })();

  const todayApts = s.appointments.filter(a => a.date === todayStr).sort((a, b) => a.time.localeCompare(b.time));
  const tomorrowApts = s.appointments.filter(a => a.date === tomorrowStr).sort((a, b) => a.time.localeCompare(b.time));
  const recentLogs = s.auditLogs.slice(0, 8);

  // Chart data
  const revenueData = [
    { name: 'Mon', revenue: 450 }, { name: 'Tue', revenue: 380 },
    { name: 'Wed', revenue: 520 }, { name: 'Thu', revenue: 290 },
    { name: 'Fri', revenue: 610 }, { name: 'Sat', revenue: 340 },
    { name: 'Sun', revenue: 0 },
  ];

  const appointmentData = [
    { name: 'Mon', count: 5 }, { name: 'Tue', count: 8 },
    { name: 'Wed', count: 6 }, { name: 'Thu', count: 4 },
    { name: 'Fri', count: 7 }, { name: 'Sat', count: 3 },
    { name: 'Sun', count: 0 },
  ];

  const treatmentPieData = [
    { name: 'Filling', value: 35, color: '#14b8a6' },
    { name: 'Crown', value: 20, color: '#3b82f6' },
    { name: 'Root Canal', value: 15, color: '#f59e0b' },
    { name: 'Cleaning', value: 25, color: '#8b5cf6' },
    { name: 'Other', value: 5, color: '#ef4444' },
  ];

  const statCards = [
    { label: "Today's Appointments", value: stats.todayAppointments, icon: <Calendar size={22} />, color: 'from-blue-500 to-blue-600', change: '+2' },
    { label: "Tomorrow's Appointments", value: stats.tomorrowAppointments, icon: <Clock size={22} />, color: 'from-purple-500 to-purple-600' },
    { label: 'New Patients (Month)', value: stats.newPatientsThisMonth, icon: <UserPlus size={22} />, color: 'from-emerald-500 to-emerald-600', change: '+3' },
    { label: 'Revenue This Month', value: `₹${stats.revenueThisMonth.toLocaleString()}`, icon: <DollarSign size={22} />, color: 'from-amber-500 to-amber-600', change: '+12%' },
    { label: 'Total Patients', value: stats.totalPatients, icon: <Users size={22} />, color: 'from-primary-500 to-primary-600' },
    { label: 'Pending Follow-ups', value: stats.pendingFollowUps, icon: <TrendingUp size={22} />, color: 'from-red-500 to-red-600' },
  ];

  const isNewSetup = s.patients.length === 0 && s.appointments.length === 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white">
            Welcome{isNewSetup ? '' : ' back'}, {s.currentUser?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-surface-500 dark:text-surface-400 mt-1">
            {isNewSetup
              ? "Let's set up your clinic. Start by adding staff, patients, and appointments."
              : "Here's what's happening at your clinic today."}
          </p>
        </div>
      </div>

      {/* Quick Setup Guide for new installations */}
      {isNewSetup && (
        <Card className="p-6 bg-gradient-to-r from-primary-500 to-primary-600 text-white">
          <h3 className="text-lg font-semibold mb-3">🚀 Quick Setup Guide</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button onClick={() => s.navigate('settings')} className="flex items-center gap-3 p-3 bg-white/10 rounded-xl hover:bg-white/20 transition-colors text-left">
              <span className="text-2xl">⚙️</span>
              <div>
                <p className="font-medium">1. Clinic Settings</p>
                <p className="text-sm text-white/80">Set up your clinic info</p>
              </div>
            </button>
            <button onClick={() => s.navigate('staff')} className="flex items-center gap-3 p-3 bg-white/10 rounded-xl hover:bg-white/20 transition-colors text-left">
              <span className="text-2xl">👥</span>
              <div>
                <p className="font-medium">2. Add Staff</p>
                <p className="text-sm text-white/80">Dentists & receptionists</p>
              </div>
            </button>
            <button onClick={() => s.navigate('patients')} className="flex items-center gap-3 p-3 bg-white/10 rounded-xl hover:bg-white/20 transition-colors text-left">
              <span className="text-2xl">🧑‍⚕️</span>
              <div>
                <p className="font-medium">3. Add Patients</p>
                <p className="text-sm text-white/80">Register your patients</p>
              </div>
            </button>
            <button onClick={() => s.navigate('appointments')} className="flex items-center gap-3 p-3 bg-white/10 rounded-xl hover:bg-white/20 transition-colors text-left">
              <span className="text-2xl">📅</span>
              <div>
                <p className="font-medium">4. Schedule</p>
                <p className="text-sm text-white/80">Book appointments</p>
              </div>
            </button>
          </div>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((stat, i) => (
          <Card key={i} className="p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-surface-500 dark:text-surface-400">{stat.label}</p>
                <p className="text-2xl font-bold text-surface-900 dark:text-white mt-1">{stat.value}</p>
                {stat.change && (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                    <ArrowUpRight size={12} />{stat.change}
                  </span>
                )}
              </div>
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white`}>
                {stat.icon}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card className="p-6">
          <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Weekly Revenue</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white', border: '1px solid #e2e8f0',
                  borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#14b8a6" strokeWidth={2} fill="url(#revGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Appointment Chart */}
        <Card className="p-6">
          <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Weekly Appointments</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={appointmentData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white', border: '1px solid #e2e8f0',
                  borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}
              />
              <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Today & Tomorrow */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Appointments */}
        <Card className="p-6 lg:col-span-1">
          <h3 className="font-semibold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
            <Calendar size={18} className="text-primary-600" />
            Today's Appointments
          </h3>
          <div className="space-y-3">
            {todayApts.length === 0 && (
              <p className="text-sm text-surface-500 py-4 text-center">No appointments today</p>
            )}
            {todayApts.map(apt => (
              <div
                key={apt.id}
                onClick={() => s.navigate('patient-detail', apt.patientId)}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-700/50 cursor-pointer transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-700 dark:text-primary-400 font-medium text-sm">
                  {apt.patientName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-surface-900 dark:text-white truncate">{apt.patientName}</p>
                  <p className="text-xs text-surface-500">{apt.time} · {apt.duration}min · {apt.doctorName}</p>
                </div>
                <Badge variant={statusBadge(apt.status)}>{apt.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Tomorrow */}
        <Card className="p-6 lg:col-span-1">
          <h3 className="font-semibold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
            <Clock size={18} className="text-purple-600" />
            Tomorrow's Appointments
          </h3>
          <div className="space-y-3">
            {tomorrowApts.length === 0 && (
              <p className="text-sm text-surface-500 py-4 text-center">No appointments tomorrow</p>
            )}
            {tomorrowApts.map(apt => (
              <div
                key={apt.id}
                onClick={() => s.navigate('patient-detail', apt.patientId)}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-700/50 cursor-pointer transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-700 dark:text-purple-400 font-medium text-sm">
                  {apt.patientName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-surface-900 dark:text-white truncate">{apt.patientName}</p>
                  <p className="text-xs text-surface-500">{apt.time} · {apt.duration}min · {apt.doctorName}</p>
                </div>
                <Badge variant={statusBadge(apt.status)}>{apt.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Treatment distribution */}
        <Card className="p-6 lg:col-span-1">
          <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Treatment Distribution</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={treatmentPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                {treatmentPieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 mt-2 justify-center">
            {treatmentPieData.map((d, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs text-surface-600 dark:text-surface-400">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                {d.name}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="p-6">
        <h3 className="font-semibold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
          <Activity size={18} className="text-primary-600" />
          Recent Activity
        </h3>
        <div className="space-y-3">
          {recentLogs.map(log => (
            <div key={log.id} className="flex items-center gap-3 py-2">
              <div className="w-8 h-8 rounded-full bg-surface-100 dark:bg-surface-700 flex items-center justify-center text-surface-500 text-xs font-medium">
                {log.userName.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-surface-700 dark:text-surface-300">
                  <span className="font-medium">{log.userName}</span>
                  {' '}{log.action.toLowerCase()} {log.entity.toLowerCase()}
                </p>
                {log.details && (
                  <p className="text-xs text-surface-500 truncate">{log.details}</p>
                )}
              </div>
              <span className="text-xs text-surface-400 whitespace-nowrap">
                {new Date(log.timestamp).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
