import { useState, useMemo } from 'react';
import { useStore } from '@/hooks/useStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { PatientPicker } from '@/components/ui/PatientPicker';
import { DoctorPicker } from '@/components/ui/DoctorPicker';
import { Plus, Search, Stethoscope, Edit2, Trash2 } from 'lucide-react';
import type { Treatment, TreatmentType } from '@/types';

const treatmentLabels: Record<string, string> = {
  filling: 'Filling', crown: 'Crown', root_canal: 'Root Canal',
  implant: 'Implant', extraction: 'Extraction', cleaning: 'Cleaning',
  bridge: 'Bridge', other: 'Other',
};

const treatmentBadges: Record<string, 'info' | 'warning' | 'danger' | 'success' | 'purple' | 'default'> = {
  filling: 'info', crown: 'warning', root_canal: 'danger',
  implant: 'purple', extraction: 'default', cleaning: 'success',
  bridge: 'info', other: 'default',
};

export function TreatmentsPage() {
  const s = useStore();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Treatment | null>(null);

  const filtered = useMemo(() => {
    return s.treatments
      .filter(t => {
        const matchSearch = `${t.patientName} ${t.treatmentName} ${t.doctorName}`
          .toLowerCase().includes(search.toLowerCase());
        const matchType = typeFilter === 'all' || t.treatmentType === typeFilter;
        return matchSearch && matchType;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [s.treatments, search, typeFilter]);

  const totalCost = filtered.reduce((sum, t) => sum + t.cost, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-surface-500 dark:text-surface-400">
            {s.treatments.length} treatments · Total: ₹{totalCost.toLocaleString()}
          </p>
        </div>
        <Button icon={<Plus size={18} />} onClick={() => { setEditing(null); setShowForm(true); }}>
          Add Treatment
        </Button>
      </div>

      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input placeholder="Search treatments..." value={search} onChange={e => setSearch(e.target.value)} icon={<Search size={18} />} />
          </div>
          <Select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            options={[{ value: 'all', label: 'All Types' }, ...Object.entries(treatmentLabels).map(([v, l]) => ({ value: v, label: l }))]}
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState icon={<Stethoscope size={48} />} title="No treatments found" action={{ label: 'Add Treatment', onClick: () => setShowForm(true) }} />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-50 dark:bg-surface-800/50 border-b border-surface-200 dark:border-surface-700">
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Treatment</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Patient</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Tooth</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Type</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Doctor</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Date</th>
                  <th className="text-right py-3 px-4 font-medium text-surface-500">Cost</th>
                  <th className="text-right py-3 px-4 font-medium text-surface-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(t => (
                  <tr key={t.id} className="border-b border-surface-100 dark:border-surface-700/50 hover:bg-surface-50 dark:hover:bg-surface-700/30">
                    <td className="py-3 px-4 font-medium text-surface-900 dark:text-white">{t.treatmentName}</td>
                    <td className="py-3 px-4">
                      <button onClick={() => s.navigate('patient-detail', t.patientId)} className="text-primary-600 dark:text-primary-400 hover:underline">
                        {t.patientName}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{t.toothNumber || '-'}</td>
                    <td className="py-3 px-4">
                      <Badge variant={treatmentBadges[t.treatmentType] || 'default'}>
                        {treatmentLabels[t.treatmentType] || t.treatmentType}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{t.doctorName}</td>
                    <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{t.date}</td>
                    <td className="py-3 px-4 text-right font-semibold text-surface-900 dark:text-white">₹{t.cost}</td>
                    <td className="py-3 px-4">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => { setEditing(t); setShowForm(true); }} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-500">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => s.deleteTreatment(t.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500">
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

      <TreatmentFormModal open={showForm} onClose={() => { setShowForm(false); setEditing(null); }} treatment={editing} />
    </div>
  );
}

function TreatmentFormModal({ open, onClose, treatment }: { open: boolean; onClose: () => void; treatment: Treatment | null }) {
  const s = useStore();
  const [patientId, setPatientId] = useState(treatment?.patientId || '');
  const [treatmentType, setTreatmentType] = useState<TreatmentType>(treatment?.treatmentType || 'filling');
  const [treatmentName, setTreatmentName] = useState(treatment?.treatmentName || 'Composite Filling');
  const [toothNumber, setToothNumber] = useState(treatment?.toothNumber?.toString() || '');
  const [cost, setCost] = useState(treatment?.cost?.toString() || '150');
  const [doctorId, setDoctorId] = useState(treatment?.doctorId || '');
  const [date, setDate] = useState(treatment?.date || new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState(treatment?.notes || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const doctor = s.users.find(d => d.id === doctorId);
    const patient = s.patients.find(p => p.id === patientId);
    if (!doctor || !patient) return;

    const data = {
      patientId, patientName: `${patient.firstName} ${patient.lastName}`,
      toothNumber: toothNumber ? parseInt(toothNumber) : undefined,
      treatmentType, treatmentName, cost: parseFloat(cost),
      doctorId, doctorName: doctor.name, date, notes,
    };

    if (treatment) {
      s.updateTreatment(treatment.id, data);
    } else {
      s.addTreatment(data);
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={treatment ? 'Edit Treatment' : 'Add Treatment'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <PatientPicker value={patientId} onChange={setPatientId} />

        <Select
          label="Treatment Type *"
          value={treatmentType}
          onChange={e => setTreatmentType(e.target.value as TreatmentType)}
          options={Object.entries(treatmentLabels).map(([v, l]) => ({ value: v, label: l }))}
        />
        <Input label="Treatment Name *" value={treatmentName} onChange={e => setTreatmentName(e.target.value)} required />
        <div className="grid grid-cols-3 gap-4">
          <Input label="Tooth #" type="number" value={toothNumber} onChange={e => setToothNumber(e.target.value)} />
          <Input label="Cost (₹) *" type="number" value={cost} onChange={e => setCost(e.target.value)} required />
          <Input label="Date *" type="date" value={date} onChange={e => setDate(e.target.value)} required />
        </div>
        <DoctorPicker value={doctorId} onChange={setDoctorId} />
        <div className="space-y-1">
          <label className="block text-sm font-medium text-surface-700 dark:text-surface-300">Notes</label>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-surface-300 dark:border-surface-600 bg-white dark:bg-surface-800 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[80px]" />
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={!patientId}>{treatment ? 'Update' : 'Add Treatment'}</Button>
        </div>
      </form>
    </Modal>
  );
}
