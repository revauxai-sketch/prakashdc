import { useState } from 'react';
import { useStore } from '@/hooks/useStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Upload, FileSpreadsheet, CheckCircle, ArrowRight, Database } from 'lucide-react';

type Step = 'upload' | 'preview' | 'mapping' | 'import' | 'complete';

const samplePatientCSV = `First Name,Last Name,Mobile,Email,Gender,DOB,Blood Group,Allergies
John,Smith,555-2001,john@email.com,male,1985-06-15,A+,None
Jane,Doe,555-2002,jane@email.com,female,1990-03-22,B+,Penicillin
Bob,Johnson,555-2003,,male,1978-11-08,O+,Latex
Alice,Williams,555-2004,alice@email.com,female,1995-01-30,AB-,None
Charlie,Brown,555-2005,,male,1982-09-14,A-,Aspirin`;

export function ImportWizardPage() {
  const s = useStore();
  const [step, setStep] = useState<Step>('upload');
  const [importType, setImportType] = useState<'patients' | 'appointments' | 'treatments' | 'invoices'>('patients');
  const [csvData, setCsvData] = useState<string[][]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [importResult, setImportResult] = useState<{ imported: number; skipped: number } | null>(null);

  const parseCSV = (text: string) => {
    const lines = text.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const data = lines.slice(1).map(l => l.split(',').map(c => c.trim()));
    return { headers, data };
  };

  const handleFileUpload = () => {
    // Use sample data for demo
    const { headers: h, data } = parseCSV(samplePatientCSV);
    setHeaders(h);
    setCsvData(data);

    // Auto-map columns
    const autoMap: Record<string, string> = {};
    h.forEach(header => {
      const lower = header.toLowerCase();
      if (lower.includes('first')) autoMap[header] = 'firstName';
      else if (lower.includes('last')) autoMap[header] = 'lastName';
      else if (lower.includes('mobile') || lower.includes('phone')) autoMap[header] = 'mobile';
      else if (lower.includes('email')) autoMap[header] = 'email';
      else if (lower.includes('gender')) autoMap[header] = 'gender';
      else if (lower.includes('dob') || lower.includes('birth')) autoMap[header] = 'dob';
      else if (lower.includes('blood')) autoMap[header] = 'bloodGroup';
      else if (lower.includes('allerg')) autoMap[header] = 'allergies';
    });
    setMapping(autoMap);
    setStep('preview');
  };

  const targetFields = [
    { value: '', label: 'Skip' },
    { value: 'firstName', label: 'First Name' },
    { value: 'lastName', label: 'Last Name' },
    { value: 'mobile', label: 'Mobile' },
    { value: 'email', label: 'Email' },
    { value: 'gender', label: 'Gender' },
    { value: 'dob', label: 'Date of Birth' },
    { value: 'bloodGroup', label: 'Blood Group' },
    { value: 'allergies', label: 'Allergies' },
    { value: 'address', label: 'Address' },
    { value: 'medicalHistory', label: 'Medical History' },
    { value: 'notes', label: 'Notes' },
  ];

  const handleImport = () => {
    setStep('import');

    // Process data
    setTimeout(() => {
      const patients = csvData.map(row => {
        const patient: Record<string, string> = {};
        headers.forEach((h, i) => {
          if (mapping[h]) {
            patient[mapping[h]] = row[i] || '';
          }
        });
        return {
          firstName: patient.firstName || 'Unknown',
          lastName: patient.lastName || '',
          mobile: patient.mobile || '000-0000',
          email: patient.email || undefined,
          gender: (patient.gender as 'male' | 'female' | 'other') || 'other',
          dob: patient.dob || '2000-01-01',
          age: patient.dob ? Math.floor((Date.now() - new Date(patient.dob).getTime()) / 31557600000) : 0,
          bloodGroup: patient.bloodGroup || undefined,
          allergies: patient.allergies || undefined,
          address: patient.address || undefined,
          medicalHistory: patient.medicalHistory || undefined,
          notes: patient.notes || undefined,
        };
      });

      const result = s.importPatients(patients as any);
      s.addImportLog({
        type: importType,
        fileName: 'imported_data.csv',
        totalRecords: csvData.length,
        imported: result.imported,
        skipped: result.skipped,
        errors: 0,
        status: 'completed',
      });
      setImportResult(result);
      setStep('complete');
    }, 1500);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      {/* Steps */}
      <div className="flex items-center justify-center gap-2">
        {(['upload', 'preview', 'mapping', 'import', 'complete'] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step === s ? 'bg-primary-600 text-white' :
              (['upload', 'preview', 'mapping', 'import', 'complete'].indexOf(step) > i) ? 'bg-primary-100 text-primary-700' :
              'bg-surface-200 dark:bg-surface-700 text-surface-500'
            }`}>
              {i + 1}
            </div>
            {i < 4 && <ArrowRight size={16} className="text-surface-300" />}
          </div>
        ))}
      </div>

      {/* Upload Step */}
      {step === 'upload' && (
        <Card className="p-8">
          <div className="text-center mb-8">
            <Database size={48} className="mx-auto text-primary-600 mb-4" />
            <h3 className="text-xl font-semibold text-surface-900 dark:text-white">Import Data</h3>
            <p className="text-surface-500 mt-2">Import your existing data from CSV or XLSX files</p>
          </div>

          <div className="max-w-md mx-auto space-y-4">
            <Select
              label="Data Type"
              value={importType}
              onChange={e => setImportType(e.target.value as typeof importType)}
              options={[
                { value: 'patients', label: 'Patients' },
                { value: 'appointments', label: 'Appointments' },
                { value: 'treatments', label: 'Treatments' },
                { value: 'invoices', label: 'Invoices' },
              ]}
            />

            <div className="border-2 border-dashed border-surface-300 dark:border-surface-600 rounded-xl p-8 text-center hover:border-primary-400 transition-colors cursor-pointer" onClick={handleFileUpload}>
              <Upload size={32} className="mx-auto text-surface-400 mb-2" />
              <p className="text-sm text-surface-600 dark:text-surface-400">Click to upload CSV/XLSX file</p>
              <p className="text-xs text-primary-600 dark:text-primary-400 mt-2">(Demo: Will use sample data)</p>
            </div>

            <Button className="w-full" onClick={handleFileUpload}>
              Load Sample Data
            </Button>
          </div>

          {/* Import History */}
          {s.importLogs.length > 0 && (
            <div className="mt-8">
              <h4 className="font-semibold text-surface-900 dark:text-white mb-3">Import History</h4>
              <div className="space-y-2">
                {s.importLogs.map(log => (
                  <div key={log.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-700/50">
                    <div className="flex items-center gap-3">
                      <FileSpreadsheet size={18} className="text-surface-500" />
                      <div>
                        <p className="text-sm font-medium text-surface-900 dark:text-white">{log.fileName}</p>
                        <p className="text-xs text-surface-500">{log.type} · {new Date(log.timestamp).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="success">{log.imported} imported</Badge>
                      {log.skipped > 0 && <Badge variant="warning">{log.skipped} skipped</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Preview Step */}
      {step === 'preview' && (
        <Card className="p-6">
          <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Data Preview</h3>
          <p className="text-sm text-surface-500 mb-4">{csvData.length} records found</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-200 dark:border-surface-700">
                  {headers.map(h => (
                    <th key={h} className="text-left py-2 px-3 font-medium text-surface-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {csvData.slice(0, 5).map((row, i) => (
                  <tr key={i} className="border-b border-surface-100 dark:border-surface-700/50">
                    {row.map((cell, j) => (
                      <td key={j} className="py-2 px-3 text-surface-700 dark:text-surface-300">{cell || '-'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-between mt-6">
            <Button variant="secondary" onClick={() => setStep('upload')}>Back</Button>
            <Button onClick={() => setStep('mapping')}>Next: Column Mapping</Button>
          </div>
        </Card>
      )}

      {/* Mapping Step */}
      {step === 'mapping' && (
        <Card className="p-6">
          <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Column Mapping</h3>
          <p className="text-sm text-surface-500 mb-6">Map your CSV columns to patient fields</p>
          <div className="space-y-3">
            {headers.map(h => (
              <div key={h} className="flex items-center gap-4">
                <div className="w-1/3">
                  <span className="text-sm font-medium text-surface-700 dark:text-surface-300">{h}</span>
                </div>
                <ArrowRight size={16} className="text-surface-400 shrink-0" />
                <div className="flex-1">
                  <Select
                    value={mapping[h] || ''}
                    onChange={e => setMapping(m => ({ ...m, [h]: e.target.value }))}
                    options={targetFields}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-6">
            <Button variant="secondary" onClick={() => setStep('preview')}>Back</Button>
            <Button onClick={handleImport}>Start Import</Button>
          </div>
        </Card>
      )}

      {/* Importing Step */}
      {step === 'import' && (
        <Card className="p-12 text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-surface-900 dark:text-white">Importing Data...</h3>
          <p className="text-surface-500 mt-2">Please wait while we process your data</p>
        </Card>
      )}

      {/* Complete Step */}
      {step === 'complete' && importResult && (
        <Card className="p-8 text-center">
          <CheckCircle size={48} className="mx-auto text-emerald-500 mb-4" />
          <h3 className="text-xl font-semibold text-surface-900 dark:text-white">Import Complete!</h3>
          <div className="flex justify-center gap-6 mt-4">
            <div>
              <p className="text-3xl font-bold text-emerald-600">{importResult.imported}</p>
              <p className="text-sm text-surface-500">Imported</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-amber-600">{importResult.skipped}</p>
              <p className="text-sm text-surface-500">Skipped (Duplicates)</p>
            </div>
          </div>
          <div className="flex justify-center gap-3 mt-6">
            <Button variant="secondary" onClick={() => { setStep('upload'); setCsvData([]); setImportResult(null); }}>Import More</Button>
            <Button onClick={() => s.navigate('patients')}>View Patients</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
