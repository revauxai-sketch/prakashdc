import { useState, useMemo } from 'react';
import { useStore } from '@/hooks/useStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { PatientPicker } from '@/components/ui/PatientPicker';
import { Upload, Search, FileText, Trash2 } from 'lucide-react';

const typeIcons: Record<string, string> = {
  photo: '📷', xray: '🩻', prescription: '📋', report: '📄', treatment_image: '🦷', other: '📁',
};

export function DocumentsPage() {
  const s = useStore();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showUpload, setShowUpload] = useState(false);

  const filtered = useMemo(() => {
    return s.documents.filter(d => {
      const matchSearch = `${d.name} ${d.patientId}`.toLowerCase().includes(search.toLowerCase());
      const matchType = typeFilter === 'all' || d.type === typeFilter;
      return matchSearch && matchType;
    });
  }, [s.documents, search, typeFilter]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-surface-500 dark:text-surface-400">{s.documents.length} documents</p>
        <Button icon={<Upload size={18} />} onClick={() => setShowUpload(true)}>Upload Document</Button>
      </div>

      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input placeholder="Search documents..." value={search} onChange={e => setSearch(e.target.value)} icon={<Search size={18} />} />
          </div>
          <Select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Types' },
              { value: 'photo', label: 'Photos' },
              { value: 'xray', label: 'X-Rays' },
              { value: 'prescription', label: 'Prescriptions' },
              { value: 'report', label: 'Reports' },
              { value: 'treatment_image', label: 'Treatment Images' },
              { value: 'other', label: 'Other' },
            ]}
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState icon={<FileText size={48} />} title="No documents found" description="Upload patient documents to get started" action={{ label: 'Upload', onClick: () => setShowUpload(true) }} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(doc => {
            const patient = s.patients.find(p => p.id === doc.patientId);
            return (
              <Card key={doc.id} className="p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-surface-100 dark:bg-surface-700 flex items-center justify-center text-2xl shrink-0">
                    {typeIcons[doc.type] || '📁'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-900 dark:text-white truncate">{doc.name}</p>
                    <p className="text-xs text-surface-500 capitalize">{doc.type.replace('_', ' ')}</p>
                    {patient && (
                      <button
                        onClick={() => s.navigate('patient-detail', patient.id)}
                        className="text-xs text-primary-600 dark:text-primary-400 hover:underline mt-1"
                      >
                        {patient.firstName} {patient.lastName}
                      </button>
                    )}
                    <p className="text-xs text-surface-400 mt-1">{new Date(doc.createdAt).toLocaleDateString()}</p>
                  </div>
                  <button
                    onClick={() => s.deleteDocument(doc.id)}
                    className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <UploadModal open={showUpload} onClose={() => setShowUpload(false)} />
    </div>
  );
}

function UploadModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useStore();
  const [patientId, setPatientId] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<'photo' | 'xray' | 'prescription' | 'report' | 'treatment_image' | 'other'>('photo');

  const patient = s.patients.find(p => p.id === patientId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient || !name) return;
    s.addDocument({
      patientId: patient.id,
      name,
      type,
      url: '#',
      uploadedBy: s.currentUser?.name || 'Unknown',
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Upload Document">
      <form onSubmit={handleSubmit} className="space-y-4">
        <PatientPicker value={patientId} onChange={setPatientId} />

        <Input label="Document Name *" value={name} onChange={e => setName(e.target.value)} required placeholder="e.g., X-Ray - Upper Right" />
        <Select
          label="Document Type"
          value={type}
          onChange={e => setType(e.target.value as typeof type)}
          options={[
            { value: 'photo', label: 'Photo' },
            { value: 'xray', label: 'X-Ray' },
            { value: 'prescription', label: 'Prescription' },
            { value: 'report', label: 'Report' },
            { value: 'treatment_image', label: 'Treatment Image' },
            { value: 'other', label: 'Other' },
          ]}
        />

        {/* File drop zone (simulated) */}
        <div className="border-2 border-dashed border-surface-300 dark:border-surface-600 rounded-xl p-8 text-center hover:border-primary-400 transition-colors cursor-pointer">
          <Upload size={32} className="mx-auto text-surface-400 mb-2" />
          <p className="text-sm text-surface-600 dark:text-surface-400">
            Click or drag file to upload
          </p>
          <p className="text-xs text-surface-400 mt-1">
            Supports images, PDFs, and documents
          </p>
          <p className="text-xs text-primary-600 dark:text-primary-400 mt-2">
            (Demo mode: files will be saved as references)
          </p>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={!patientId || !name}>Upload</Button>
        </div>
      </form>
    </Modal>
  );
}
