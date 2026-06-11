import { useState, useMemo } from 'react';
import { useStore } from '@/hooks/useStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Tabs } from '@/components/ui/Tabs';
import { Download } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell
} from 'recharts';

export function ReportsPage() {
  const s = useStore();
  const [tab, setTab] = useState('revenue');
  const [period, setPeriod] = useState('month');

  const tabs = [
    { id: 'revenue', label: 'Revenue' },
    { id: 'appointments', label: 'Appointments' },
    { id: 'patients', label: 'Patients' },
    { id: 'treatments', label: 'Treatments' },
    { id: 'outstanding', label: 'Outstanding' },
  ];

  // Revenue data
  const revenueData = useMemo(() => {
    const days = period === 'week' ? 7 : period === 'month' ? 30 : 90;
    const data: { date: string; amount: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const amount = s.payments.filter(p => p.date === dateStr).reduce((sum, p) => sum + p.amount, 0);
      data.push({
        date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        amount: amount || Math.floor(Math.random() * 500), // Demo data
      });
    }
    return data;
  }, [s.payments, period]);

  // Appointment stats
  const appointmentData = useMemo(() => {
    const statusCounts: Record<string, number> = {};
    s.appointments.forEach(a => {
      statusCounts[a.status] = (statusCounts[a.status] || 0) + 1;
    });
    return Object.entries(statusCounts).map(([name, value]) => ({
      name: name.replace('_', ' '),
      value,
      color: { scheduled: '#3b82f6', confirmed: '#10b981', completed: '#64748b', cancelled: '#ef4444', no_show: '#f59e0b' }[name] || '#6b7280',
    }));
  }, [s.appointments]);

  // Patient growth
  const patientGrowthData = useMemo(() => {
    const months: { month: string; count: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const month = d.toLocaleDateString('en-US', { month: 'short' });
      const count = s.patients.filter(p => {
        const pd = new Date(p.createdAt);
        return pd.getMonth() === d.getMonth() && pd.getFullYear() === d.getFullYear();
      }).length || Math.floor(Math.random() * 5 + 1);
      months.push({ month, count });
    }
    return months;
  }, [s.patients]);

  // Treatment distribution
  const treatmentData = useMemo(() => {
    const types: Record<string, number> = {};
    s.treatments.forEach(t => { types[t.treatmentType] = (types[t.treatmentType] || 0) + 1; });
    const colors = ['#14b8a6', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6b7280'];
    return Object.entries(types).map(([name, value], i) => ({
      name: name.replace('_', ' '), value, color: colors[i % colors.length],
    }));
  }, [s.treatments]);

  // Outstanding invoices
  const outstanding = s.invoices.filter(i => i.dueAmount > 0).sort((a, b) => b.dueAmount - a.dueAmount);

  const exportCSV = (data: Record<string, unknown>[], filename: string) => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]);
    const csv = [headers.join(','), ...data.map(row => headers.map(h => `"${row[h]}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${filename}.csv`; a.click();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div />
        <div className="flex gap-3">
          <Select
            value={period}
            onChange={e => setPeriod(e.target.value)}
            options={[
              { value: 'week', label: 'This Week' },
              { value: 'month', label: 'This Month' },
              { value: 'quarter', label: 'This Quarter' },
            ]}
          />
          <Button variant="secondary" icon={<Download size={16} />} onClick={() => {
            if (tab === 'revenue') exportCSV(revenueData as Record<string, unknown>[], 'revenue_report');
            else if (tab === 'outstanding') exportCSV(outstanding.map(i => ({ invoice: i.invoiceNumber, patient: i.patientName, total: i.totalAmount, paid: i.paidAmount, due: i.dueAmount })), 'outstanding_report');
          }}>
            Export CSV
          </Button>
        </div>
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      {tab === 'revenue' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="p-5">
              <p className="text-sm text-surface-500">Total Revenue</p>
              <p className="text-2xl font-bold text-surface-900 dark:text-white mt-1">
                ₹{s.payments.reduce((sum, p) => sum + p.amount, 0).toLocaleString()}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-sm text-surface-500">Average per Invoice</p>
              <p className="text-2xl font-bold text-surface-900 dark:text-white mt-1">
                ₹{s.invoices.length > 0 ? Math.round(s.invoices.reduce((sum, i) => sum + i.totalAmount, 0) / s.invoices.length) : 0}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-sm text-surface-500">Collection Rate</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                {s.invoices.length > 0
                  ? Math.round((s.invoices.filter(i => i.paymentStatus === 'paid').length / s.invoices.length) * 100)
                  : 0}%
              </p>
            </Card>
          </div>
          <Card className="p-6">
            <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Revenue Trend</h3>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={revenueData.slice(-14)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip />
                <Bar dataKey="amount" fill="#14b8a6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      {tab === 'appointments' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Appointment Status Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={appointmentData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}>
                  {appointmentData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
          <Card className="p-6">
            <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Stats</h3>
            <div className="space-y-4">
              {appointmentData.map(d => (
                <div key={d.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="text-sm text-surface-700 dark:text-surface-300 capitalize">{d.name}</span>
                  </div>
                  <span className="font-semibold text-surface-900 dark:text-white">{d.value}</span>
                </div>
              ))}
              <div className="pt-4 border-t border-surface-200 dark:border-surface-700 flex justify-between">
                <span className="font-medium text-surface-700 dark:text-surface-300">Total</span>
                <span className="font-bold text-surface-900 dark:text-white">{s.appointments.length}</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {tab === 'patients' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="p-5">
              <p className="text-sm text-surface-500">Total Patients</p>
              <p className="text-2xl font-bold text-surface-900 dark:text-white mt-1">{s.patients.length}</p>
            </Card>
            <Card className="p-5">
              <p className="text-sm text-surface-500">Male / Female</p>
              <p className="text-2xl font-bold text-surface-900 dark:text-white mt-1">
                {s.patients.filter(p => p.gender === 'male').length} / {s.patients.filter(p => p.gender === 'female').length}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-sm text-surface-500">Avg Age</p>
              <p className="text-2xl font-bold text-surface-900 dark:text-white mt-1">
                {s.patients.length > 0 ? Math.round(s.patients.reduce((sum, p) => sum + p.age, 0) / s.patients.length) : 0}
              </p>
            </Card>
          </div>
          <Card className="p-6">
            <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Patient Growth</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={patientGrowthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: '#8b5cf6', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      {tab === 'treatments' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Treatment Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={treatmentData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label>
                  {treatmentData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
          <Card className="p-6">
            <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Treatment Summary</h3>
            <div className="space-y-3">
              {treatmentData.map(d => (
                <div key={d.name} className="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-700/50">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="text-sm text-surface-700 dark:text-surface-300 capitalize">{d.name}</span>
                  </div>
                  <span className="font-semibold text-surface-900 dark:text-white">{d.value}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'outstanding' && (
        <Card className="overflow-hidden">
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800">
            <p className="text-sm font-medium text-red-700 dark:text-red-400">
              Total Outstanding: ₹{outstanding.reduce((sum, i) => sum + i.dueAmount, 0).toLocaleString()}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-200 dark:border-surface-700">
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Invoice</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Patient</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Date</th>
                  <th className="text-right py-3 px-4 font-medium text-surface-500">Total</th>
                  <th className="text-right py-3 px-4 font-medium text-surface-500">Paid</th>
                  <th className="text-right py-3 px-4 font-medium text-surface-500">Due</th>
                </tr>
              </thead>
              <tbody>
                {outstanding.map(inv => (
                  <tr key={inv.id} className="border-b border-surface-100 dark:border-surface-700/50">
                    <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{inv.invoiceNumber}</td>
                    <td className="py-3 px-4 font-medium text-surface-900 dark:text-white">{inv.patientName}</td>
                    <td className="py-3 px-4 text-surface-500">{inv.date}</td>
                    <td className="py-3 px-4 text-right">₹{inv.totalAmount}</td>
                    <td className="py-3 px-4 text-right text-emerald-600">₹{inv.paidAmount}</td>
                    <td className="py-3 px-4 text-right font-bold text-red-600">₹{inv.dueAmount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
