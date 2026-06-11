import { useState } from 'react';
import { useStore } from '@/hooks/useStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Plus, Edit2, Trash2, UserCheck, UserX } from 'lucide-react';
import type { User, UserRole } from '@/types';

const roleBadge = (role: string) => {
  const m: Record<string, 'danger' | 'info' | 'purple'> = {
    super_admin: 'danger', dentist: 'info', receptionist: 'purple',
  };
  return m[role] || 'default' as const;
};

export function StaffPage() {
  const s = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <p className="text-surface-500 dark:text-surface-400">{s.users.length} staff members</p>
        <Button icon={<Plus size={18} />} onClick={() => { setEditing(null); setShowForm(true); }}>
          Add Staff
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {s.users.map(user => (
          <Card key={user.id} className="p-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-semibold text-lg shrink-0">
                {user.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-surface-900 dark:text-white truncate">{user.name}</h3>
                  {!user.active && <Badge variant="danger">Inactive</Badge>}
                </div>
                <p className="text-sm text-surface-500 mt-0.5">{user.email}</p>
                {user.phone && <p className="text-sm text-surface-500">{user.phone}</p>}
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant={roleBadge(user.role)}>
                    {user.role.replace('_', ' ')}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-surface-100 dark:border-surface-700">
              <Button size="sm" variant="ghost" icon={<Edit2 size={14} />} onClick={() => { setEditing(user); setShowForm(true); }}>
                Edit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                icon={user.active ? <UserX size={14} /> : <UserCheck size={14} />}
                onClick={() => s.updateUser(user.id, { active: !user.active })}
              >
                {user.active ? 'Deactivate' : 'Activate'}
              </Button>
              {user.id !== s.currentUser?.id && (
                <Button size="sm" variant="ghost" icon={<Trash2 size={14} />} onClick={() => setDeleteConfirm(user.id)} className="text-red-500">
                  Delete
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Form Modal */}
      <StaffFormModal
        open={showForm}
        onClose={() => { setShowForm(false); setEditing(null); }}
        user={editing}
      />

      {/* Delete Confirm */}
      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Staff" size="sm">
        <p className="text-surface-600 dark:text-surface-400 mb-6">
          Are you sure you want to delete this staff member?
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => { if (deleteConfirm) s.deleteUser(deleteConfirm); setDeleteConfirm(null); }}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
}

function StaffFormModal({ open, onClose, user }: { open: boolean; onClose: () => void; user: User | null }) {
  const s = useStore();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(user?.role || 'receptionist');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (user) {
      const updates: Partial<User> = { name, email, phone, role };
      if (password) updates.password = password;
      s.updateUser(user.id, updates);
    } else {
      s.addUser({ name, email, phone, role, password: password || 'password123', active: true });
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={user ? 'Edit Staff' : 'Add Staff'} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Full Name *" value={name} onChange={e => setName(e.target.value)} required />
        <Input label="Email *" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        <Input label="Phone" value={phone} onChange={e => setPhone(e.target.value)} />
        <Input label={user ? "New Password (leave blank to keep)" : "Password *"} type="password" value={password} onChange={e => setPassword(e.target.value)} required={!user} placeholder={user ? "••••••••" : "Enter password"} />
        <Select
          label="Role *"
          value={role}
          onChange={e => setRole(e.target.value as UserRole)}
          options={[
            { value: 'super_admin', label: 'Super Admin' },
            { value: 'dentist', label: 'Dentist' },
            { value: 'receptionist', label: 'Receptionist' },
          ]}
        />
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">{user ? 'Update' : 'Add Staff'}</Button>
        </div>
      </form>
    </Modal>
  );
}
