import { useState, useMemo, useEffect } from 'react';
import { useStore } from '@/hooks/useStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { Select } from '@/components/ui/Select';
import { toast } from '@/components/ui/Toast';
import {
  Plus, Search, Users, Phone, Mail, Edit2, Trash2, Eye,
  Calendar, Camera
} from 'lucide-react';
import type { Patient } from '@/types';

export function PatientsPage() {
  const s = useStore();
  const [search, setSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return s.patients.filter(p => {
      const matchSearch = `${p.firstName} ${p.lastName} ${p.patientId} ${p.mobile} ${p.email || ''}`
        .toLowerCase().includes(search.toLowerCase());
      const matchGender = genderFilter === 'all' || p.gender === genderFilter;
      return matchSearch && matchGender;
    });
  }, [s.patients, search, genderFilter]);

  const canEdit = s.currentUser?.role !== 'dentist';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-surface-500 dark:text-surface-400">
            {s.patients.length} total patients
          </p>
        </div>
        {canEdit && (
          <Button icon={<Plus size={18} />} onClick={() => { setEditingPatient(null); setShowForm(true); }}>
            Add Patient
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              placeholder="Search by name, ID, phone, email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              icon={<Search size={18} />}
            />
          </div>
          <Select
            value={genderFilter}
            onChange={e => setGenderFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Genders' },
              { value: 'male', label: 'Male' },
              { value: 'female', label: 'Female' },
              { value: 'other', label: 'Other' },
            ]}
          />
        </div>
      </Card>

      {/* Patient List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users size={48} />}
          title="No patients found"
          description={search ? 'Try a different search term' : 'Add your first patient to get started'}
          action={canEdit ? { label: 'Add Patient', onClick: () => setShowForm(true) } : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(patient => (
            <Card key={patient.id} hover className="p-5" onClick={() => s.navigate('patient-detail', patient.id)}>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-semibold text-lg shrink-0 overflow-hidden">
                  {patient.photo ? (
                    <img src={patient.photo} alt={patient.firstName} className="w-full h-full object-cover" />
                  ) : (
                    <>{patient.firstName[0]}{patient.lastName[0]}</>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-surface-900 dark:text-white truncate">
                      {patient.firstName} {patient.lastName}
                    </h3>
                    <Badge variant="info">{patient.patientId}</Badge>
                  </div>
                  <div className="mt-2 space-y-1">
                    <p className="text-sm text-surface-500 flex items-center gap-2">
                      <Phone size={14} /> {patient.mobile}
                    </p>
                    {patient.email && (
                      <p className="text-sm text-surface-500 flex items-center gap-2 truncate">
                        <Mail size={14} /> {patient.email}
                      </p>
                    )}
                    <p className="text-sm text-surface-500 flex items-center gap-2">
                      <Calendar size={14} /> Age: {patient.age} · {patient.gender}
                    </p>
                  </div>
                  {patient.allergies && patient.allergies !== 'None' && (
                    <Badge variant="danger" className="mt-2">Allergy: {patient.allergies}</Badge>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-surface-100 dark:border-surface-700">
                <Button size="sm" variant="ghost" icon={<Eye size={14} />} onClick={(e) => { e.stopPropagation(); s.navigate('patient-detail', patient.id); }}>
                  View
                </Button>
                {canEdit && (
                  <>
                    <Button size="sm" variant="ghost" icon={<Edit2 size={14} />} onClick={(e) => { e.stopPropagation(); setEditingPatient(patient); setShowForm(true); }}>
                      Edit
                    </Button>
                    <Button size="sm" variant="ghost" icon={<Trash2 size={14} />} onClick={(e) => { e.stopPropagation(); setDeleteConfirm(patient.id); }} className="text-red-500 hover:text-red-700">
                      Delete
                    </Button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Patient Form Modal */}
      <PatientForm
        open={showForm}
        onClose={() => { setShowForm(false); setEditingPatient(null); }}
        patient={editingPatient}
      />

      {/* Delete Confirm */}
      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Patient" size="sm">
        <p className="text-surface-600 dark:text-surface-400 mb-6">
          Are you sure you want to delete this patient? This action cannot be undone.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => { if (deleteConfirm) s.deletePatient(deleteConfirm); setDeleteConfirm(null); }}>
            Delete Patient
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function PatientForm({ open, onClose, patient }: { open: boolean; onClose: () => void; patient: Patient | null }) {
  const s = useStore();
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [form, setForm] = useState<{
    firstName: string; lastName: string; mobile: string; email: string;
    gender: 'male' | 'female' | 'other'; dob: string; age: number; address: string;
    bloodGroup: string; medicalHistory: string; allergies: string;
    emergencyContact: string; emergencyPhone: string; notes: string;
  }>({
    firstName: '', lastName: '', mobile: '', email: '', gender: 'male',
    dob: '', age: 0, address: '', bloodGroup: '', medicalHistory: '',
    allergies: '', emergencyContact: '', emergencyPhone: '', notes: '',
  });

  const resetForm = () => {
    if (patient) {
      setPhoto(patient.photo);
      setForm({
        firstName: patient.firstName, lastName: patient.lastName, mobile: patient.mobile,
        email: patient.email || '', gender: patient.gender, dob: patient.dob || '',
        age: patient.age, address: patient.address || '', bloodGroup: patient.bloodGroup || '',
        medicalHistory: patient.medicalHistory || '', allergies: patient.allergies || '',
        emergencyContact: patient.emergencyContact || '', emergencyPhone: patient.emergencyPhone || '',
        notes: patient.notes || '',
      });
    } else {
      setPhoto(undefined);
      setForm({
        firstName: '', lastName: '', mobile: '', email: '', gender: 'male',
        dob: '', age: 0, address: '', bloodGroup: '', medicalHistory: '',
        allergies: '', emergencyContact: '', emergencyPhone: '', notes: '',
      });
    }
  };

  useEffect(() => {
    if (open) resetForm();
  }, [open, patient]);

  const handleDobChange = (dob: string) => {
    const age = dob ? Math.floor((Date.now() - new Date(dob).getTime()) / 31557600000) : 0;
    setForm(f => ({ ...f, dob, age }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (patient) {
      s.updatePatient(patient.id, { ...form, photo });
      toast.success('Patient Updated', `${form.firstName} ${form.lastName}'s information has been updated.`);
    } else {
      s.addPatient({ ...form, photo });
      toast.success('Patient Added', `${form.firstName} ${form.lastName} has been registered successfully.`);
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={patient ? 'Edit Patient' : 'Add New Patient'} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Profile Photo */}
        <div className="flex justify-center mb-2">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-surface-100 dark:bg-surface-700 flex items-center justify-center overflow-hidden border-4 border-white dark:border-surface-600 shadow-lg">
              {photo ? (
                <img src={photo} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl text-surface-400">
                  {form.firstName ? form.firstName[0].toUpperCase() : '?'}
                </span>
              )}
            </div>
            <label className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary-600 hover:bg-primary-700 flex items-center justify-center cursor-pointer shadow-lg transition-colors">
              <Camera size={14} className="text-white" />
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="First Name *" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} required />
          <Input label="Last Name *" value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} required />
          <Input label="Mobile *" value={form.mobile} onChange={e => setForm(f => ({ ...f, mobile: e.target.value }))} required />
          <Input label="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          <Select
            label="Gender *"
            value={form.gender}
            onChange={e => setForm(f => ({ ...f, gender: e.target.value as 'male' | 'female' | 'other' }))}
            options={[
              { value: 'male', label: 'Male' },
              { value: 'female', label: 'Female' },
              { value: 'other', label: 'Other' },
            ]}
          />
          <Input label="Date of Birth" type="date" value={form.dob} onChange={e => handleDobChange(e.target.value)} />
          <Input label="Age" type="number" value={form.age.toString()} onChange={e => setForm(f => ({ ...f, age: parseInt(e.target.value) || 0 }))} placeholder="Enter age if DOB unknown" />
          <Select
            label="Blood Group"
            value={form.bloodGroup}
            onChange={e => setForm(f => ({ ...f, bloodGroup: e.target.value }))}
            options={[
              { value: '', label: 'Select' },
              { value: 'A+', label: 'A+' }, { value: 'A-', label: 'A-' },
              { value: 'B+', label: 'B+' }, { value: 'B-', label: 'B-' },
              { value: 'AB+', label: 'AB+' }, { value: 'AB-', label: 'AB-' },
              { value: 'O+', label: 'O+' }, { value: 'O-', label: 'O-' },
            ]}
          />
        </div>
        <Input label="Address" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300">Medical History</label>
            <textarea
              value={form.medicalHistory}
              onChange={e => setForm(f => ({ ...f, medicalHistory: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-surface-300 dark:border-surface-600 bg-white dark:bg-surface-800 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[80px]"
            />
          </div>
          <Input label="Allergies" value={form.allergies} onChange={e => setForm(f => ({ ...f, allergies: e.target.value }))} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Emergency Contact" value={form.emergencyContact} onChange={e => setForm(f => ({ ...f, emergencyContact: e.target.value }))} />
          <Input label="Emergency Phone" value={form.emergencyPhone} onChange={e => setForm(f => ({ ...f, emergencyPhone: e.target.value }))} />
        </div>
        <div className="space-y-1">
          <label className="block text-sm font-medium text-surface-700 dark:text-surface-300">Notes</label>
          <textarea
            value={form.notes}
            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            className="w-full px-4 py-2.5 rounded-xl border border-surface-300 dark:border-surface-600 bg-white dark:bg-surface-800 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[80px]"
          />
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">{patient ? 'Update Patient' : 'Add Patient'}</Button>
        </div>
      </form>
    </Modal>
  );
}
