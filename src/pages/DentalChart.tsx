import { useState, useMemo } from 'react';
import { useStore } from '@/hooks/useStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/utils/cn';
import { PatientPicker } from '@/components/ui/PatientPicker';
import { DoctorPicker } from '@/components/ui/DoctorPicker';
import { Plus } from 'lucide-react';
import type { TreatmentType } from '@/types';

// Tooth numbering (FDI / Universal) - 32 teeth
const UPPER_TEETH = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const LOWER_TEETH = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

const treatmentColors: Record<string, string> = {
  filling: '#3b82f6',
  crown: '#f59e0b',
  root_canal: '#ef4444',
  implant: '#8b5cf6',
  extraction: '#64748b',
  cleaning: '#14b8a6',
  bridge: '#ec4899',
  other: '#6b7280',
};

const treatmentLabels: Record<string, string> = {
  filling: 'Filling',
  crown: 'Crown',
  root_canal: 'Root Canal',
  implant: 'Implant',
  extraction: 'Extraction',
  cleaning: 'Cleaning',
  bridge: 'Bridge',
  other: 'Other',
};

function ToothIcon({ number, color, selected, onClick }: { number: number; color?: string; selected: boolean; onClick: () => void }) {
  const fill = color || '#e2e8f0';
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-col items-center gap-1 transition-all duration-200 group',
        selected && 'scale-110'
      )}
      title={`Tooth ${number}`}
    >
      <svg width="36" height="42" viewBox="0 0 36 42" className="tooth-svg">
        <path
          d="M18 2C12 2 8 6 6 10C4 14 3 18 4 22C5 26 7 30 10 34C12 37 14 40 18 40C22 40 24 37 26 34C29 30 31 26 32 22C33 18 32 14 30 10C28 6 24 2 18 2Z"
          fill={fill}
          stroke={selected ? '#0f766e' : '#94a3b8'}
          strokeWidth={selected ? 2.5 : 1.5}
          className="transition-all"
        />
      </svg>
      <span className={cn(
        'text-xs font-medium',
        selected ? 'text-primary-600 dark:text-primary-400' : 'text-surface-500'
      )}>
        {number}
      </span>
    </button>
  );
}

export function DentalChartPage() {
  const s = useStore();
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedTooth, setSelectedTooth] = useState<number | null>(null);
  const [showTreatmentForm, setShowTreatmentForm] = useState(false);

  const patient = s.patients.find(p => p.id === selectedPatientId);
  const patientTreatments = selectedPatientId ? s.getPatientTreatments(selectedPatientId) : [];

  const toothTreatments = useMemo(() => {
    const map: Record<number, { type: string; color: string }> = {};
    patientTreatments.forEach(t => {
      if (t.toothNumber) {
        map[t.toothNumber] = { type: t.treatmentType, color: treatmentColors[t.treatmentType] || treatmentColors.other };
      }
    });
    return map;
  }, [patientTreatments]);

  const selectedToothHistory = selectedTooth
    ? patientTreatments.filter(t => t.toothNumber === selectedTooth)
    : [];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Patient Selector */}
      <Card className="p-6">
        <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Select Patient</h3>
        <div className="max-w-md">
          <PatientPicker value={selectedPatientId} onChange={(id) => { setSelectedPatientId(id); setSelectedTooth(null); }} label="Patient" />
        </div>
      </Card>

      {patient && (
        <>
          {/* Dental Chart */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-surface-900 dark:text-white">Interactive Dental Chart</h3>
              {selectedTooth && (
                <Button size="sm" icon={<Plus size={16} />} onClick={() => setShowTreatmentForm(true)}>
                  Add Treatment to Tooth #{selectedTooth}
                </Button>
              )}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 mb-6">
              {Object.entries(treatmentLabels).map(([key, label]) => (
                <div key={key} className="flex items-center gap-2 text-xs">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: treatmentColors[key] }} />
                  <span className="text-surface-600 dark:text-surface-400">{label}</span>
                </div>
              ))}
            </div>

            {/* Upper Teeth */}
            <div className="mb-2">
              <p className="text-xs text-surface-500 mb-2 text-center font-medium">Upper Jaw</p>
              <div className="flex justify-center gap-1 sm:gap-2 flex-wrap">
                {UPPER_TEETH.map(num => (
                  <ToothIcon
                    key={num}
                    number={num}
                    color={toothTreatments[num]?.color}
                    selected={selectedTooth === num}
                    onClick={() => setSelectedTooth(selectedTooth === num ? null : num)}
                  />
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="border-t-2 border-dashed border-surface-300 dark:border-surface-600 my-4" />

            {/* Lower Teeth */}
            <div>
              <div className="flex justify-center gap-1 sm:gap-2 flex-wrap">
                {LOWER_TEETH.map(num => (
                  <ToothIcon
                    key={num}
                    number={num}
                    color={toothTreatments[num]?.color}
                    selected={selectedTooth === num}
                    onClick={() => setSelectedTooth(selectedTooth === num ? null : num)}
                  />
                ))}
              </div>
              <p className="text-xs text-surface-500 mt-2 text-center font-medium">Lower Jaw</p>
            </div>
          </Card>

          {/* Selected Tooth History */}
          {selectedTooth && (
            <Card className="p-6 animate-fade-in">
              <h3 className="font-semibold text-surface-900 dark:text-white mb-4">
                Tooth #{selectedTooth} - Treatment History
              </h3>
              {selectedToothHistory.length === 0 ? (
                <p className="text-sm text-surface-500 py-4 text-center">No treatments recorded for this tooth</p>
              ) : (
                <div className="space-y-3">
                  {selectedToothHistory.map(t => (
                    <div key={t.id} className="flex items-center justify-between p-4 rounded-xl bg-surface-50 dark:bg-surface-700/50">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: treatmentColors[t.treatmentType] }} />
                        <div>
                          <p className="font-medium text-surface-900 dark:text-white">{t.treatmentName}</p>
                          <p className="text-sm text-surface-500">{t.date} · {t.doctorName}</p>
                          {t.notes && <p className="text-xs text-surface-400 mt-1">{t.notes}</p>}
                        </div>
                      </div>
                      <span className="font-semibold text-surface-900 dark:text-white">₹{t.cost}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {/* All treatments table */}
          <Card className="p-6">
            <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Complete Treatment History</h3>
            {patientTreatments.length === 0 ? (
              <p className="text-sm text-surface-500 py-4 text-center">No treatments recorded</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-surface-200 dark:border-surface-700">
                      <th className="text-left py-3 px-4 font-medium text-surface-500">Treatment</th>
                      <th className="text-left py-3 px-4 font-medium text-surface-500">Tooth</th>
                      <th className="text-left py-3 px-4 font-medium text-surface-500">Type</th>
                      <th className="text-left py-3 px-4 font-medium text-surface-500">Doctor</th>
                      <th className="text-left py-3 px-4 font-medium text-surface-500">Date</th>
                      <th className="text-right py-3 px-4 font-medium text-surface-500">Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patientTreatments.map(t => (
                      <tr key={t.id} className="border-b border-surface-100 dark:border-surface-700/50">
                        <td className="py-3 px-4 font-medium text-surface-900 dark:text-white">{t.treatmentName}</td>
                        <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{t.toothNumber || '-'}</td>
                        <td className="py-3 px-4">
                          <Badge>{treatmentLabels[t.treatmentType] || t.treatmentType}</Badge>
                        </td>
                        <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{t.doctorName}</td>
                        <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{t.date}</td>
                        <td className="py-3 px-4 text-right font-semibold text-surface-900 dark:text-white">₹{t.cost}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}

      {/* Treatment Form */}
      {showTreatmentForm && patient && selectedTooth && (
        <TreatmentFormModal
          open={showTreatmentForm}
          onClose={() => setShowTreatmentForm(false)}
          patientId={patient.id}
          patientName={`${patient.firstName} ${patient.lastName}`}
          toothNumber={selectedTooth}
        />
      )}
    </div>
  );
}

function TreatmentFormModal({ open, onClose, patientId, patientName, toothNumber }: {
  open: boolean; onClose: () => void; patientId: string; patientName: string; toothNumber: number;
}) {
  const s = useStore();
  const [treatmentType, setTreatmentType] = useState<TreatmentType>('filling');
  const [treatmentName, setTreatmentName] = useState('Composite Filling');
  const [cost, setCost] = useState('150');
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  const handleTypeChange = (type: TreatmentType) => {
    setTreatmentType(type);
    const names: Record<string, string> = {
      filling: 'Composite Filling', crown: 'Porcelain Crown', root_canal: 'Root Canal Treatment',
      implant: 'Dental Implant', extraction: 'Tooth Extraction', cleaning: 'Professional Cleaning',
      bridge: 'Dental Bridge', other: 'Other Treatment',
    };
    const costs: Record<string, string> = {
      filling: '150', crown: '800', root_canal: '600', implant: '2000',
      extraction: '200', cleaning: '100', bridge: '1200', other: '0',
    };
    setTreatmentName(names[type] || 'Other');
    setCost(costs[type] || '0');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const doctor = s.users.find(d => d.id === doctorId);
    if (!doctor) return;
    s.addTreatment({
      patientId, patientName, toothNumber, treatmentType, treatmentName,
      cost: parseFloat(cost), doctorId, doctorName: doctor.name, date, notes,
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={`Add Treatment - Tooth #${toothNumber}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          label="Treatment Type *"
          value={treatmentType}
          onChange={e => handleTypeChange(e.target.value as TreatmentType)}
          options={Object.entries(treatmentLabels).map(([v, l]) => ({ value: v, label: l }))}
        />
        <Input label="Treatment Name *" value={treatmentName} onChange={e => setTreatmentName(e.target.value)} required />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Cost (₹) *" type="number" value={cost} onChange={e => setCost(e.target.value)} required />
          <Input label="Date *" type="date" value={date} onChange={e => setDate(e.target.value)} required />
        </div>
        <DoctorPicker value={doctorId} onChange={setDoctorId} />
        <div className="space-y-1">
          <label className="block text-sm font-medium text-surface-700 dark:text-surface-300">Notes</label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-surface-300 dark:border-surface-600 bg-white dark:bg-surface-800 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[80px]"
          />
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save Treatment</Button>
        </div>
      </form>
    </Modal>
  );
}
