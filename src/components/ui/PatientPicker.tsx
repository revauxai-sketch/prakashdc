import { useState, useRef, useEffect } from 'react';
import { useStore } from '@/hooks/useStore';
import { Search, X, ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';

interface PatientPickerProps {
  value: string;
  onChange: (patientId: string) => void;
  label?: string;
  required?: boolean;
}

export function PatientPicker({ value, onChange, label = 'Patient *' }: PatientPickerProps) {
  const s = useStore();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  const selected = s.patients.find(p => p.id === value);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Recent patients = last 10 sorted by updatedAt
  const recentPatients = [...s.patients]
    .sort((a, b) => (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt))
    .slice(0, 10);

  const filtered = search.length > 0
    ? s.patients.filter(p =>
        `${p.firstName} ${p.lastName} ${p.patientId} ${p.mobile} ${p.email || ''}`
          .toLowerCase().includes(search.toLowerCase())
      ).slice(0, 10)
    : recentPatients;

  return (
    <div className="space-y-1" ref={ref}>
      <label className="block text-sm font-medium text-surface-700 dark:text-surface-300">{label}</label>
      {selected ? (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800">
          <div className="w-9 h-9 rounded-full bg-primary-200 dark:bg-primary-800 flex items-center justify-center text-primary-700 dark:text-primary-300 text-sm font-semibold overflow-hidden shrink-0">
            {selected.photo
              ? <img src={selected.photo} alt="" className="w-full h-full object-cover" />
              : selected.firstName[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-surface-900 dark:text-white">{selected.firstName} {selected.lastName}</p>
            <p className="text-xs text-surface-500">{selected.patientId} · {selected.mobile}</p>
          </div>
          <button type="button" onClick={() => { onChange(''); setSearch(''); setOpen(true); }} className="p-1 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-800 text-primary-600 dark:text-primary-400">
            <X size={16} />
          </button>
        </div>
      ) : (
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className={cn(
              'w-full flex items-center gap-3 px-4 py-2.5 rounded-xl border text-left transition-all',
              open
                ? 'border-primary-500 ring-2 ring-primary-500'
                : 'border-surface-300 dark:border-surface-600 hover:border-surface-400 dark:hover:border-surface-500',
              'bg-white dark:bg-surface-800'
            )}
          >
            <Search size={16} className="text-surface-400 shrink-0" />
            <span className="text-sm text-surface-400 flex-1">Select patient...</span>
            <ChevronDown size={16} className={cn('text-surface-400 transition-transform', open && 'rotate-180')} />
          </button>

          {open && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl shadow-2xl z-50 overflow-hidden animate-scale-in">
              {/* Search input */}
              <div className="p-2 border-b border-surface-200 dark:border-surface-700">
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
                  <input
                    autoFocus
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Type to search..."
                    className="w-full pl-9 pr-4 py-2 rounded-lg bg-surface-50 dark:bg-surface-700 text-surface-900 dark:text-white placeholder:text-surface-400 focus:outline-none text-sm"
                  />
                </div>
              </div>

              {/* Label */}
              {search.length === 0 && filtered.length > 0 && (
                <div className="px-3 py-1.5 text-xs font-medium text-surface-400 uppercase tracking-wider">
                  Recent Patients
                </div>
              )}

              {/* List */}
              <div className="max-h-60 overflow-y-auto">
                {filtered.length === 0 ? (
                  <div className="px-4 py-6 text-center text-sm text-surface-500">
                    {s.patients.length === 0 ? 'No patients registered yet' : 'No patients found'}
                  </div>
                ) : (
                  filtered.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => { onChange(p.id); setSearch(''); setOpen(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-surface-50 dark:hover:bg-surface-700 text-left transition-colors"
                    >
                      <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-700 dark:text-primary-400 text-sm font-medium overflow-hidden shrink-0">
                        {p.photo ? <img src={p.photo} alt="" className="w-full h-full object-cover" /> : p.firstName[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-surface-900 dark:text-white">{p.firstName} {p.lastName}</p>
                        <p className="text-xs text-surface-500">{p.patientId} · {p.mobile}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
