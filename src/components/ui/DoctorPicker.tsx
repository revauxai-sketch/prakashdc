import { useState, useRef, useEffect } from 'react';
import { useStore } from '@/hooks/useStore';
import { ChevronDown, Stethoscope } from 'lucide-react';
import { cn } from '@/utils/cn';

interface DoctorPickerProps {
  value: string;
  onChange: (doctorId: string) => void;
  label?: string;
}

export function DoctorPicker({ value, onChange, label = 'Doctor *' }: DoctorPickerProps) {
  const s = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const allDoctors = s.users.filter(u => u.role === 'dentist' && u.active);
  const selected = allDoctors.find(d => d.id === value);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // If no doctors, show a message
  if (allDoctors.length === 0) {
    return (
      <div className="space-y-1">
        <label className="block text-sm font-medium text-surface-700 dark:text-surface-300">{label}</label>
        <div className="px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-sm text-amber-700 dark:text-amber-400">
          No dentists found. Add a dentist in Staff Management first.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1" ref={ref}>
      <label className="block text-sm font-medium text-surface-700 dark:text-surface-300">{label}</label>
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
          {selected ? (
            <>
              <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                <Stethoscope size={14} />
              </div>
              <span className="text-sm font-medium text-surface-900 dark:text-white flex-1">{selected.name}</span>
            </>
          ) : (
            <>
              <Stethoscope size={16} className="text-surface-400 shrink-0" />
              <span className="text-sm text-surface-400 flex-1">Select doctor...</span>
            </>
          )}
          <ChevronDown size={16} className={cn('text-surface-400 transition-transform', open && 'rotate-180')} />
        </button>

        {open && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl shadow-2xl z-50 overflow-hidden animate-scale-in">
            <div className="px-3 py-1.5 text-xs font-medium text-surface-400 uppercase tracking-wider border-b border-surface-100 dark:border-surface-700">
              Available Doctors
            </div>
            <div className="max-h-48 overflow-y-auto">
              {allDoctors.map(d => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => { onChange(d.id); setOpen(false); }}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 hover:bg-surface-50 dark:hover:bg-surface-700 text-left transition-colors',
                    value === d.id && 'bg-primary-50 dark:bg-primary-900/20'
                  )}
                >
                  <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-medium text-sm shrink-0">
                    {d.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-900 dark:text-white">{d.name}</p>
                    {d.phone && <p className="text-xs text-surface-500">{d.phone}</p>}
                  </div>
                  {value === d.id && (
                    <div className="w-2 h-2 rounded-full bg-primary-500 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
