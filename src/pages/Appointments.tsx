import { useState, useMemo } from 'react';
import { useStore } from '@/hooks/useStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { toast } from '@/components/ui/Toast';
import { PatientPicker } from '@/components/ui/PatientPicker';
import { DoctorPicker } from '@/components/ui/DoctorPicker';
import { Plus, Search, Calendar, Edit2, Trash2, CheckCircle, XCircle } from 'lucide-react';
import type { Appointment, AppointmentStatus } from '@/types';

const statusBadge = (s: string) => {
  const m: Record<string, 'success' | 'info' | 'warning' | 'danger' | 'default'> = {
    scheduled: 'info', confirmed: 'success', completed: 'default',
    cancelled: 'danger', no_show: 'warning',
  };
  return m[s] || 'default';
};

export function AppointmentsPage() {
  const s = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Appointment | null>(null);

  const filtered = useMemo(() => {
    return s.appointments
      .filter(a => {
        const matchSearch = `${a.patientName} ${a.appointmentId} ${a.doctorName}`
          .toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'all' || a.status === statusFilter;
        const matchDate = !dateFilter || a.date === dateFilter;
        return matchSearch && matchStatus && matchDate;
      })
      .sort((a, b) => {
        const dateComp = b.date.localeCompare(a.date);
        return dateComp !== 0 ? dateComp : a.time.localeCompare(b.time);
      });
  }, [s.appointments, search, statusFilter, dateFilter]);

  const updateStatus = (id: string, status: AppointmentStatus) => {
    s.updateAppointment(id, { status });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-surface-500 dark:text-surface-400">{s.appointments.length} total appointments</p>
        <Button icon={<Plus size={18} />} onClick={() => { setEditing(null); setShowForm(true); }}>
          New Appointment
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input placeholder="Search patient, ID, doctor..." value={search} onChange={e => setSearch(e.target.value)} icon={<Search size={18} />} />
          </div>
          <Select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Status' },
              { value: 'scheduled', label: 'Scheduled' },
              { value: 'confirmed', label: 'Confirmed' },
              { value: 'completed', label: 'Completed' },
              { value: 'cancelled', label: 'Cancelled' },
              { value: 'no_show', label: 'No Show' },
            ]}
          />
          <Input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} />
        </div>
      </Card>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState icon={<Calendar size={48} />} title="No appointments found" action={{ label: 'Create Appointment', onClick: () => setShowForm(true) }} />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-50 dark:bg-surface-800/50 border-b border-surface-200 dark:border-surface-700">
                  <th className="text-left py-3 px-4 font-medium text-surface-500">ID</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Patient</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Doctor</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Time</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Duration</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Status</th>
                  <th className="text-right py-3 px-4 font-medium text-surface-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(apt => (
                  <tr key={apt.id} className="border-b border-surface-100 dark:border-surface-700/50 hover:bg-surface-50 dark:hover:bg-surface-700/30 transition-colors">
                    <td className="py-3 px-4 text-surface-500 font-mono text-xs">{apt.appointmentId}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => s.navigate('patient-detail', apt.patientId)}
                        className="font-medium text-primary-600 dark:text-primary-400 hover:underline"
                      >
                        {apt.patientName}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{apt.doctorName}</td>
                    <td className="py-3 px-4 text-surface-900 dark:text-white font-medium">{apt.date}</td>
                    <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{apt.time}</td>
                    <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{apt.duration}min</td>
                    <td className="py-3 px-4"><Badge variant={statusBadge(apt.status)}>{apt.status.replace('_', ' ')}</Badge></td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        {(apt.status === 'scheduled') && (
                          <button onClick={() => updateStatus(apt.id, 'confirmed')} className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-emerald-600" title="Confirm">
                            <CheckCircle size={16} />
                          </button>
                        )}
                        {(apt.status === 'confirmed') && (
                          <button onClick={() => updateStatus(apt.id, 'completed')} className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-600" title="Complete">
                            <CheckCircle size={16} />
                          </button>
                        )}
                        {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                          <button onClick={() => updateStatus(apt.id, 'cancelled')} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500" title="Cancel">
                            <XCircle size={16} />
                          </button>
                        )}
                        <button onClick={() => { setEditing(apt); setShowForm(true); }} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-500" title="Edit">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => s.deleteAppointment(apt.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500" title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <AppointmentForm open={showForm} onClose={() => { setShowForm(false); setEditing(null); }} appointment={editing} />
    </div>
  );
}

function AppointmentForm({ open, onClose, appointment }: { open: boolean; onClose: () => void; appointment: Appointment | null }) {
  const s = useStore();
  const [patientId, setPatientId] = useState(appointment?.patientId || '');
  const [doctorId, setDoctorId] = useState(appointment?.doctorId || '');
  const [date, setDate] = useState(appointment?.date || new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(appointment?.time || '09:00');
  const [duration, setDuration] = useState(appointment?.duration?.toString() || '30');
  const [notes, setNotes] = useState(appointment?.notes || '');
  const [status, setStatus] = useState<AppointmentStatus>(appointment?.status || 'scheduled');

  const selectedPatient = s.patients.find(p => p.id === patientId);
  const selectedDoctor = s.users.find(d => d.id === doctorId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !selectedDoctor) return;

    const data = {
      patientId: selectedPatient.id,
      patientName: `${selectedPatient.firstName} ${selectedPatient.lastName}`,
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      date, time, duration: parseInt(duration), notes, status,
    };

    if (appointment) {
      s.updateAppointment(appointment.id, data);
      toast.success('Appointment Updated', `Appointment for ${selectedPatient.firstName} ${selectedPatient.lastName} has been updated.`);
    } else {
      s.addAppointment(data);
      toast.success('Appointment Scheduled', `Appointment for ${selectedPatient.firstName} ${selectedPatient.lastName} on ${date} at ${time}.`);
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={appointment ? 'Edit Appointment' : 'New Appointment'} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <PatientPicker value={patientId} onChange={setPatientId} />
        <DoctorPicker value={doctorId} onChange={setDoctorId} />

        <div className="grid grid-cols-2 gap-4">
          <Input label="Date *" type="date" value={date} onChange={e => setDate(e.target.value)} required />
          <Input label="Time *" type="time" value={time} onChange={e => setTime(e.target.value)} required />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Duration"
            value={duration}
            onChange={e => setDuration(e.target.value)}
            options={[
              { value: '15', label: '15 minutes' },
              { value: '30', label: '30 minutes' },
              { value: '45', label: '45 minutes' },
              { value: '60', label: '1 hour' },
              { value: '90', label: '1.5 hours' },
              { value: '120', label: '2 hours' },
            ]}
          />
          <Select
            label="Status"
            value={status}
            onChange={e => setStatus(e.target.value as AppointmentStatus)}
            options={[
              { value: 'scheduled', label: 'Scheduled' },
              { value: 'confirmed', label: 'Confirmed' },
              { value: 'completed', label: 'Completed' },
              { value: 'cancelled', label: 'Cancelled' },
              { value: 'no_show', label: 'No Show' },
            ]}
          />
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-surface-700 dark:text-surface-300">Notes</label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-surface-300 dark:border-surface-600 bg-white dark:bg-surface-800 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[80px]"
            placeholder="Appointment notes..."
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={!patientId}>{appointment ? 'Update' : 'Create Appointment'}</Button>
        </div>
      </form>
    </Modal>
  );
}
