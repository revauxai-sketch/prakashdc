import { useState, useMemo } from 'react';
import { useStore } from '@/hooks/useStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';

const HOURS = Array.from({ length: 10 }, (_, i) => i + 8); // 8:00 - 17:00

const statusColors: Record<string, string> = {
  scheduled: 'bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-800 dark:text-blue-300',
  confirmed: 'bg-emerald-100 dark:bg-emerald-900/30 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300',
  completed: 'bg-surface-100 dark:bg-surface-700 border-surface-300 dark:border-surface-600 text-surface-600 dark:text-surface-400',
  cancelled: 'bg-red-100 dark:bg-red-900/30 border-red-300 dark:border-red-700 text-red-800 dark:text-red-300',
  no_show: 'bg-amber-100 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300',
};

export function CalendarPage() {
  const s = useStore();
  const [view, setView] = useState<'day' | 'week' | 'month'>('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [doctorFilter, setDoctorFilter] = useState('all');
  const doctors = s.getDoctors();

  const fmt = (d: Date) => d.toISOString().split('T')[0];

  const navigate = (dir: number) => {
    const d = new Date(currentDate);
    if (view === 'day') d.setDate(d.getDate() + dir);
    else if (view === 'week') d.setDate(d.getDate() + dir * 7);
    else d.setMonth(d.getMonth() + dir);
    setCurrentDate(d);
  };

  const filteredApts = useMemo(() => {
    return s.appointments.filter(a =>
      doctorFilter === 'all' || a.doctorId === doctorFilter
    );
  }, [s.appointments, doctorFilter]);

  const getDateLabel = () => {
    if (view === 'day') return currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    if (view === 'week') {
      const start = new Date(currentDate);
      start.setDate(start.getDate() - start.getDay());
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    }
    return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  // Week dates
  const weekDates = useMemo(() => {
    const start = new Date(currentDate);
    start.setDate(start.getDate() - start.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      return d;
    });
  }, [currentDate]);

  // Month grid
  const monthGrid = useMemo(() => {
    const first = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const start = new Date(first);
    start.setDate(start.getDate() - start.getDay());
    const days: Date[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      days.push(d);
    }
    return days;
  }, [currentDate]);

  const todayStr = fmt(new Date());

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => navigate(-1)}><ChevronLeft size={18} /></Button>
            <Button variant="ghost" size="sm" onClick={() => setCurrentDate(new Date())}>Today</Button>
            <Button variant="ghost" size="sm" onClick={() => navigate(1)}><ChevronRight size={18} /></Button>
          </div>
          <h3 className="text-lg font-semibold text-surface-900 dark:text-white">{getDateLabel()}</h3>
        </div>
        <div className="flex items-center gap-3">
          <Select
            value={doctorFilter}
            onChange={e => setDoctorFilter(e.target.value)}
            options={[{ value: 'all', label: 'All Doctors' }, ...doctors.map(d => ({ value: d.id, label: d.name }))]}
          />
          <div className="flex bg-surface-100 dark:bg-surface-800 rounded-xl p-1">
            {(['day', 'week', 'month'] as const).map(v => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  'px-3 py-1.5 text-sm font-medium rounded-lg transition-all capitalize',
                  view === v ? 'bg-white dark:bg-surface-700 text-primary-700 dark:text-primary-400 shadow-sm' : 'text-surface-500'
                )}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4">
        {Object.entries(statusColors).map(([status, color]) => (
          <div key={status} className="flex items-center gap-2 text-xs">
            <div className={cn('w-3 h-3 rounded-full border', color)} />
            <span className="text-surface-600 dark:text-surface-400 capitalize">{status.replace('_', ' ')}</span>
          </div>
        ))}
      </div>

      {/* Day View */}
      {view === 'day' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            {HOURS.map(hour => {
              const hourApts = filteredApts.filter(a => a.date === fmt(currentDate) && parseInt(a.time.split(':')[0]) === hour);
              return (
                <div key={hour} className="flex border-b border-surface-100 dark:border-surface-700/50 min-h-[80px]">
                  <div className="w-20 shrink-0 px-3 py-2 text-sm text-surface-500 font-medium border-r border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800/50">
                    {hour.toString().padStart(2, '0')}:00
                  </div>
                  <div className="flex-1 p-2 flex flex-wrap gap-2">
                    {hourApts.map(apt => (
                      <div
                        key={apt.id}
                        onClick={() => s.navigate('patient-detail', apt.patientId)}
                        className={cn('px-3 py-2 rounded-lg border text-sm cursor-pointer hover:shadow-md transition-shadow', statusColors[apt.status])}
                      >
                        <p className="font-medium">{apt.patientName}</p>
                        <p className="text-xs opacity-75">{apt.time} · {apt.duration}min · {apt.doctorName}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Week View */}
      {view === 'week' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            {/* Day headers */}
            <div className="grid grid-cols-8 border-b border-surface-200 dark:border-surface-700">
              <div className="px-3 py-2 text-sm font-medium text-surface-500 border-r border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800/50" />
              {weekDates.map(d => (
                <div
                  key={d.toISOString()}
                  className={cn(
                    'px-2 py-3 text-center border-r border-surface-200 dark:border-surface-700 last:border-r-0',
                    fmt(d) === todayStr ? 'bg-primary-50 dark:bg-primary-900/20' : 'bg-surface-50 dark:bg-surface-800/50'
                  )}
                >
                  <p className="text-xs text-surface-500">{d.toLocaleDateString('en-US', { weekday: 'short' })}</p>
                  <p className={cn(
                    'text-lg font-semibold mt-0.5',
                    fmt(d) === todayStr ? 'text-primary-600 dark:text-primary-400' : 'text-surface-900 dark:text-white'
                  )}>
                    {d.getDate()}
                  </p>
                </div>
              ))}
            </div>
            {/* Time slots */}
            {HOURS.map(hour => (
              <div key={hour} className="grid grid-cols-8 border-b border-surface-100 dark:border-surface-700/50 min-h-[70px]">
                <div className="px-3 py-2 text-xs text-surface-500 font-medium border-r border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800/50">
                  {hour.toString().padStart(2, '0')}:00
                </div>
                {weekDates.map(d => {
                  const dayApts = filteredApts.filter(a => a.date === fmt(d) && parseInt(a.time.split(':')[0]) === hour);
                  return (
                    <div key={d.toISOString()} className="p-1 border-r border-surface-100 dark:border-surface-700/50 last:border-r-0">
                      {dayApts.map(apt => (
                        <div
                          key={apt.id}
                          onClick={() => s.navigate('patient-detail', apt.patientId)}
                          className={cn('px-2 py-1 rounded text-xs cursor-pointer border mb-1 hover:shadow-sm transition-shadow', statusColors[apt.status])}
                        >
                          <p className="font-medium truncate">{apt.patientName}</p>
                          <p className="opacity-75">{apt.time}</p>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Month View */}
      {view === 'month' && (
        <Card className="overflow-hidden">
          <div className="grid grid-cols-7">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="px-2 py-3 text-center text-sm font-medium text-surface-500 border-b border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800/50">
                {d}
              </div>
            ))}
            {monthGrid.map((d, i) => {
              const dateStr = fmt(d);
              const dayApts = filteredApts.filter(a => a.date === dateStr);
              const isCurrentMonth = d.getMonth() === currentDate.getMonth();
              return (
                <div
                  key={i}
                  className={cn(
                    'min-h-[100px] p-2 border-b border-r border-surface-100 dark:border-surface-700/50',
                    !isCurrentMonth && 'bg-surface-50/50 dark:bg-surface-800/30',
                    dateStr === todayStr && 'bg-primary-50/50 dark:bg-primary-900/10'
                  )}
                >
                  <p className={cn(
                    'text-sm font-medium mb-1',
                    dateStr === todayStr ? 'text-primary-600 dark:text-primary-400' : isCurrentMonth ? 'text-surface-900 dark:text-white' : 'text-surface-400'
                  )}>
                    {d.getDate()}
                  </p>
                  <div className="space-y-1">
                    {dayApts.slice(0, 3).map(apt => (
                      <div
                        key={apt.id}
                        onClick={() => s.navigate('patient-detail', apt.patientId)}
                        className={cn('px-1.5 py-0.5 rounded text-xs cursor-pointer truncate border', statusColors[apt.status])}
                      >
                        {apt.time} {apt.patientName}
                      </div>
                    ))}
                    {dayApts.length > 3 && (
                      <p className="text-xs text-surface-500 pl-1">+{dayApts.length - 3} more</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
