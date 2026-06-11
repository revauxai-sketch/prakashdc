import { useState, useMemo } from 'react';
import { useStore } from '@/hooks/useStore';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Search, Activity } from 'lucide-react';

const actionColors: Record<string, 'success' | 'info' | 'warning' | 'danger' | 'purple' | 'default'> = {
  Created: 'success', Updated: 'info', Deleted: 'danger',
  Login: 'purple', Logout: 'default', Completed: 'success',
  Uploaded: 'info', Imported: 'warning',
};

export function AuditLogsPage() {
  const s = useStore();
  const [search, setSearch] = useState('');
  const [entityFilter, setEntityFilter] = useState('all');

  const entities = [...new Set(s.auditLogs.map(l => l.entity))];

  const filtered = useMemo(() => {
    return s.auditLogs.filter(log => {
      const matchSearch = `${log.userName} ${log.action} ${log.entity} ${log.details || ''}`
        .toLowerCase().includes(search.toLowerCase());
      const matchEntity = entityFilter === 'all' || log.entity === entityFilter;
      return matchSearch && matchEntity;
    });
  }, [s.auditLogs, search, entityFilter]);

  return (
    <div className="space-y-6 animate-fade-in">
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input placeholder="Search logs..." value={search} onChange={e => setSearch(e.target.value)} icon={<Search size={18} />} />
          </div>
          <Select
            value={entityFilter}
            onChange={e => setEntityFilter(e.target.value)}
            options={[{ value: 'all', label: 'All Entities' }, ...entities.map(e => ({ value: e, label: e }))]}
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState icon={<Activity size={48} />} title="No activity logs" />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-50 dark:bg-surface-800/50 border-b border-surface-200 dark:border-surface-700">
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Time</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">User</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Action</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Entity</th>
                  <th className="text-left py-3 px-4 font-medium text-surface-500">Details</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(log => (
                  <tr key={log.id} className="border-b border-surface-100 dark:border-surface-700/50 hover:bg-surface-50 dark:hover:bg-surface-700/30">
                    <td className="py-3 px-4 text-surface-500 text-xs whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-medium text-surface-900 dark:text-white">{log.userName}</td>
                    <td className="py-3 px-4">
                      <Badge variant={actionColors[log.action] || 'default'}>{log.action}</Badge>
                    </td>
                    <td className="py-3 px-4 text-surface-600 dark:text-surface-400">{log.entity}</td>
                    <td className="py-3 px-4 text-surface-500 max-w-[300px] truncate">{log.details || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
