import { useState } from 'react';
import { useStore } from '@/hooks/useStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  ArrowLeft, Phone, Mail, MapPin, Heart, AlertTriangle,
  Calendar, Stethoscope, Receipt, FileText, StickyNote,
  User
} from 'lucide-react';

const statusBadge = (s: string) => {
  const m: Record<string, 'success' | 'info' | 'warning' | 'danger' | 'default'> = {
    scheduled: 'info', confirmed: 'success', completed: 'default',
    cancelled: 'danger', no_show: 'warning',
    paid: 'success', partial: 'warning', unpaid: 'danger',
  };
  return m[s] || 'default';
};

export function PatientDetailPage() {
  const s = useStore();
  const [tab, setTab] = useState('overview');
  const patient = s.selectedPatientId ? s.getPatientById(s.selectedPatientId) : null;

  if (!patient) {
    return (
      <div className="text-center py-20">
        <p className="text-surface-500">Patient not found</p>
        <Button className="mt-4" onClick={() => s.navigate('patients')}>Back to Patients</Button>
      </div>
    );
  }

  const appointments = s.getPatientAppointments(patient.id);
  const treatments = s.getPatientTreatments(patient.id);
  const invoices = s.getPatientInvoices(patient.id);
  const documents = s.getPatientDocuments(patient.id);
  const upcoming = appointments.filter(a => a.status === 'scheduled' || a.status === 'confirmed');
  // past appointments available for reference

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'appointments', label: 'Appointments', count: appointments.length },
    { id: 'treatments', label: 'Treatments', count: treatments.length },
    { id: 'invoices', label: 'Invoices', count: invoices.length },
    { id: 'documents', label: 'Files', count: documents.length },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back */}
      <Button variant="ghost" icon={<ArrowLeft size={18} />} onClick={() => s.navigate('patients')}>
        Back to Patients
      </Button>

      {/* Patient Header */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-2xl shrink-0">
            {patient.firstName[0]}{patient.lastName[0]}
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between flex-wrap gap-2">
              <div>
                <h2 className="text-2xl font-bold text-surface-900 dark:text-white">
                  {patient.firstName} {patient.lastName}
                </h2>
                <Badge variant="info" className="mt-1">{patient.patientId}</Badge>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => s.navigate('dental-chart')}>
                  <Stethoscope size={16} /> Dental Chart
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
              <div className="flex items-center gap-2 text-sm text-surface-600 dark:text-surface-400">
                <Phone size={16} /> {patient.mobile}
              </div>
              {patient.email && (
                <div className="flex items-center gap-2 text-sm text-surface-600 dark:text-surface-400">
                  <Mail size={16} /> {patient.email}
                </div>
              )}
              <div className="flex items-center gap-2 text-sm text-surface-600 dark:text-surface-400">
                <User size={16} /> {patient.gender}, Age {patient.age}
              </div>
              {patient.bloodGroup && (
                <div className="flex items-center gap-2 text-sm text-surface-600 dark:text-surface-400">
                  <Heart size={16} /> {patient.bloodGroup}
                </div>
              )}
              {patient.address && (
                <div className="flex items-center gap-2 text-sm text-surface-600 dark:text-surface-400 col-span-full">
                  <MapPin size={16} /> {patient.address}
                </div>
              )}
            </div>
            {patient.allergies && patient.allergies !== 'None' && (
              <div className="mt-3 flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
                <AlertTriangle size={16} className="text-red-600 dark:text-red-400" />
                <span className="text-sm text-red-700 dark:text-red-400 font-medium">
                  Allergies: {patient.allergies}
                </span>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      {/* Tab Content */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Medical Info */}
          <Card className="p-6">
            <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Medical Information</h3>
            <div className="space-y-3">
              <InfoRow label="Medical History" value={patient.medicalHistory || 'None'} />
              <InfoRow label="Allergies" value={patient.allergies || 'None'} />
              <InfoRow label="Blood Group" value={patient.bloodGroup || 'Not specified'} />
              <InfoRow label="Emergency Contact" value={patient.emergencyContact ? `${patient.emergencyContact} (${patient.emergencyPhone})` : 'Not specified'} />
            </div>
          </Card>

          {/* Upcoming Appointments */}
          <Card className="p-6">
            <h3 className="font-semibold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
              <Calendar size={18} className="text-primary-600" />
              Upcoming Appointments
            </h3>
            {upcoming.length === 0 ? (
              <p className="text-sm text-surface-500 py-4 text-center">No upcoming appointments</p>
            ) : (
              <div className="space-y-3">
                {upcoming.slice(0, 5).map(apt => (
                  <div key={apt.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-700/50">
                    <div>
                      <p className="text-sm font-medium text-surface-900 dark:text-white">{apt.date}</p>
                      <p className="text-xs text-surface-500">{apt.time} · {apt.duration}min · {apt.doctorName}</p>
                    </div>
                    <Badge variant={statusBadge(apt.status)}>{apt.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Recent Treatments */}
          <Card className="p-6">
            <h3 className="font-semibold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
              <Stethoscope size={18} className="text-emerald-600" />
              Recent Treatments
            </h3>
            {treatments.length === 0 ? (
              <p className="text-sm text-surface-500 py-4 text-center">No treatments yet</p>
            ) : (
              <div className="space-y-3">
                {treatments.slice(0, 5).map(t => (
                  <div key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-700/50">
                    <div>
                      <p className="text-sm font-medium text-surface-900 dark:text-white">{t.treatmentName}</p>
                      <p className="text-xs text-surface-500">
                        {t.toothNumber ? `Tooth #${t.toothNumber} · ` : ''}{t.date} · {t.doctorName}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-surface-900 dark:text-white">₹{t.cost}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Notes */}
          <Card className="p-6">
            <h3 className="font-semibold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
              <StickyNote size={18} className="text-amber-600" />
              Notes
            </h3>
            <p className="text-sm text-surface-600 dark:text-surface-400">
              {patient.notes || 'No notes added'}
            </p>
          </Card>
        </div>
      )}

      {tab === 'appointments' && (
        <Card className="p-6">
          {appointments.length === 0 ? (
            <EmptyState icon={<Calendar size={48} />} title="No appointments" description="This patient has no appointments yet" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-surface-200 dark:border-surface-700">
                    <th className="text-left py-3 px-4 font-medium text-surface-500">ID</th>
                    <th className="text-left py-3 px-4 font-medium text-surface-500">Date</th>
                    <th className="text-left py-3 px-4 font-medium text-surface-500">Time</th>
                    <th className="text-left py-3 px-4 font-medium text-surface-500">Doctor</th>
                    <th className="text-left py-3 px-4 font-medium text-surface-500">Duration</th>
                    <th className="text-left py-3 px-4 font-medium text-surface-500">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-surface-500">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map(apt => (
                    <tr key={apt.id} className="border-b border-surface-100 dark:border-surface-700/50 hover:bg-surface-50 dark:hover:bg-surface-700/30">
                      <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{apt.appointmentId}</td>
                      <td className="py-3 px-4 text-surface-900 dark:text-white font-medium">{apt.date}</td>
                      <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{apt.time}</td>
                      <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{apt.doctorName}</td>
                      <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{apt.duration}min</td>
                      <td className="py-3 px-4"><Badge variant={statusBadge(apt.status)}>{apt.status}</Badge></td>
                      <td className="py-3 px-4 text-surface-500 max-w-[200px] truncate">{apt.notes || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {tab === 'treatments' && (
        <Card className="p-6">
          {treatments.length === 0 ? (
            <EmptyState icon={<Stethoscope size={48} />} title="No treatments" description="This patient has no treatments yet" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-surface-200 dark:border-surface-700">
                    <th className="text-left py-3 px-4 font-medium text-surface-500">Treatment</th>
                    <th className="text-left py-3 px-4 font-medium text-surface-500">Tooth</th>
                    <th className="text-left py-3 px-4 font-medium text-surface-500">Doctor</th>
                    <th className="text-left py-3 px-4 font-medium text-surface-500">Date</th>
                    <th className="text-right py-3 px-4 font-medium text-surface-500">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {treatments.map(t => (
                    <tr key={t.id} className="border-b border-surface-100 dark:border-surface-700/50 hover:bg-surface-50 dark:hover:bg-surface-700/30">
                      <td className="py-3 px-4 text-surface-900 dark:text-white font-medium">{t.treatmentName}</td>
                      <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{t.toothNumber || '-'}</td>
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
      )}

      {tab === 'invoices' && (
        <Card className="p-6">
          {invoices.length === 0 ? (
            <EmptyState icon={<Receipt size={48} />} title="No invoices" description="This patient has no invoices yet" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-surface-200 dark:border-surface-700">
                    <th className="text-left py-3 px-4 font-medium text-surface-500">Invoice #</th>
                    <th className="text-left py-3 px-4 font-medium text-surface-500">Date</th>
                    <th className="text-right py-3 px-4 font-medium text-surface-500">Total</th>
                    <th className="text-right py-3 px-4 font-medium text-surface-500">Paid</th>
                    <th className="text-right py-3 px-4 font-medium text-surface-500">Due</th>
                    <th className="text-left py-3 px-4 font-medium text-surface-500">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map(inv => (
                    <tr key={inv.id} className="border-b border-surface-100 dark:border-surface-700/50 hover:bg-surface-50 dark:hover:bg-surface-700/30">
                      <td className="py-3 px-4 text-surface-900 dark:text-white font-medium">{inv.invoiceNumber}</td>
                      <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{inv.date}</td>
                      <td className="py-3 px-4 text-right font-semibold text-surface-900 dark:text-white">₹{inv.totalAmount}</td>
                      <td className="py-3 px-4 text-right text-emerald-600">₹{inv.paidAmount}</td>
                      <td className="py-3 px-4 text-right text-red-600">₹{inv.dueAmount}</td>
                      <td className="py-3 px-4"><Badge variant={statusBadge(inv.paymentStatus)}>{inv.paymentStatus}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {tab === 'documents' && (
        <Card className="p-6">
          {documents.length === 0 ? (
            <EmptyState icon={<FileText size={48} />} title="No files" description="No documents uploaded for this patient" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.map(doc => (
                <div key={doc.id} className="p-4 rounded-xl border border-surface-200 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-700/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600">
                      <FileText size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-surface-900 dark:text-white truncate">{doc.name}</p>
                      <p className="text-xs text-surface-500">{doc.type} · {new Date(doc.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-2 border-b border-surface-100 dark:border-surface-700/50 last:border-0">
      <span className="text-sm text-surface-500">{label}</span>
      <span className="text-sm font-medium text-surface-900 dark:text-white">{value}</span>
    </div>
  );
}
