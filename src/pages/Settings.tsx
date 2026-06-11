import { useState } from 'react';
import { useStore } from '@/hooks/useStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Save, Building2, Clock, RefreshCw } from 'lucide-react';

export function SettingsPage() {
  const s = useStore();
  const [settings, setSettings] = useState(s.settings);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    s.updateSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <Card className="p-6">
        <h3 className="font-semibold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
          <Building2 size={20} className="text-primary-600" />
          Clinic Information
        </h3>
        <div className="space-y-4">
          <Input label="Clinic Name" value={settings.clinicName} onChange={e => setSettings(s => ({ ...s, clinicName: e.target.value }))} />
          <Input label="Address" value={settings.address} onChange={e => setSettings(s => ({ ...s, address: e.target.value }))} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Phone" value={settings.phone} onChange={e => setSettings(s => ({ ...s, phone: e.target.value }))} />
            <Input label="Email" value={settings.email} onChange={e => setSettings(s => ({ ...s, email: e.target.value }))} />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
          <Clock size={20} className="text-primary-600" />
          Working Hours
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Opening Time" type="time" value={settings.workingHours.start} onChange={e => setSettings(s => ({ ...s, workingHours: { ...s.workingHours, start: e.target.value } }))} />
          <Input label="Closing Time" type="time" value={settings.workingHours.end} onChange={e => setSettings(s => ({ ...s, workingHours: { ...s.workingHours, end: e.target.value } }))} />
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">Working Days</label>
          <div className="flex flex-wrap gap-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => (
              <button
                key={day}
                onClick={() => setSettings(s => ({
                  ...s,
                  workingDays: s.workingDays.includes(i)
                    ? s.workingDays.filter(d => d !== i)
                    : [...s.workingDays, i].sort()
                }))}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  settings.workingDays.includes(i)
                    ? 'bg-primary-600 text-white'
                    : 'bg-surface-100 dark:bg-surface-700 text-surface-600 dark:text-surface-400'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Billing Settings</h3>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Currency Symbol" value={settings.currency} onChange={e => setSettings(s => ({ ...s, currency: e.target.value }))} />
          <Input label="Tax Rate (%)" type="number" value={settings.taxRate.toString()} onChange={e => setSettings(s => ({ ...s, taxRate: parseFloat(e.target.value) || 0 }))} />
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
          <RefreshCw size={20} className="text-red-600" />
          Data Management
        </h3>
        <p className="text-sm text-surface-500 mb-4">Reset all data to default demo state. This cannot be undone.</p>
        <Button variant="danger" onClick={() => { if (confirm('Reset all data?')) s.resetData(); }}>
          Reset All Data
        </Button>
      </Card>

      <div className="flex justify-end">
        <Button icon={<Save size={18} />} onClick={handleSave}>
          {saved ? 'Saved!' : 'Save Settings'}
        </Button>
      </div>
    </div>
  );
}
