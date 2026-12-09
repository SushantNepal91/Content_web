'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/shared/AuthProvider';
import { useRouter } from 'next/navigation';
import { Plus, Users, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

export default function UsersPage() {
  const { user: currentUser, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'admin', bio: '', website: '', instagram: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && currentUser?.role !== 'super_admin') {
      router.push('/admin');
    }
  }, [currentUser, authLoading, router]);

  const fetchUsers = () => {
    fetch('/api/users', { credentials: 'include' })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setUsers(data.data);
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('User created');
        setShowForm(false);
        setForm({ name: '', email: '', password: '', role: 'admin', bio: '', website: '', instagram: '' });
        fetchUsers();
      } else {
        toast.error(data.error || 'Failed');
      }
    } catch {
      toast.error('Failed');
    } finally {
      setSubmitting(false);
    }
  };

  const roleConfig: Record<string, { label: string; className: string }> = {
    super_admin: { label: 'Super Admin', className: 'bg-gold/20 text-gold-dark' },
    admin: { label: 'Admin', className: 'bg-parchment text-charcoal-light' },
  };

  return (
    <div className="min-h-screen bg-ivory/50">
      <div className="bg-white border-b border-stone-warm px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users size={20} className="text-gold" />
          <h1 className="font-serif text-2xl font-semibold text-charcoal">Users</h1>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-5 py-2.5 bg-charcoal text-ivory text-sm font-sans font-medium hover:bg-charcoal-soft transition-colors"
        >
          <Plus size={16} />
          Add User
        </button>
      </div>

      <div className="p-8">
        {/* Create user form */}
        {showForm && (
          <form onSubmit={handleCreate} className="bg-white border border-stone-warm p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Shield size={16} className="text-gold" />
              <h3 className="font-serif text-lg font-semibold text-charcoal">Create Admin User</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {[
                { key: 'name', label: 'Full Name', type: 'text', required: true },
                { key: 'email', label: 'Email', type: 'email', required: true },
                { key: 'password', label: 'Password (min. 8 chars)', type: 'password', required: true },
                { key: 'bio', label: 'Bio', type: 'text' },
                { key: 'website', label: 'Website', type: 'url' },
                { key: 'instagram', label: 'Instagram Profile URL or Handle', type: 'text' },
              ].map(({ key, label, type, required }) => (
                <div key={key}>
                  <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-1">
                    {label}{required && ' *'}
                  </label>
                  <input
                    type={type}
                    value={(form as Record<string, string>)[key] || ''}
                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    required={required}
                    minLength={key === 'password' ? 8 : undefined}
                    className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
                  />
                </div>
              ))}

              <div>
                <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-1">
                  Role *
                </label>
                <select
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                  className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
                >
                  <option value="admin">Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>
            </div>

            <div className="bg-parchment border border-stone-warm p-4 mb-4">
              <p className="text-xs font-sans text-charcoal-light">
                <strong>Admin</strong> can review, approve/reject articles, and manage categories and tags.
                <br />
                <strong>Super Admin</strong> has full access including creating/editing articles and managing users.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-charcoal text-ivory text-sm font-sans font-medium hover:bg-charcoal-soft disabled:opacity-50 transition-colors"
              >
                {submitting ? 'Creating...' : 'Create User'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-5 py-2 border border-stone-warm text-charcoal-light text-sm font-sans hover:border-charcoal transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Users table */}
        <div className="bg-white border border-stone-warm overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center"><div className="w-6 h-6 border-2 border-gold/30 border-t-gold rounded-full animate-spin mx-auto" /></div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-stone-warm">
                  <th className="px-5 py-3 text-left text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark">User</th>
                  <th className="px-5 py-3 text-left text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark hidden md:table-cell">Email</th>
                  <th className="px-5 py-3 text-left text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark">Role</th>
                  <th className="px-5 py-3 text-left text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark hidden lg:table-cell">Last Login</th>
                  <th className="px-5 py-3 text-left text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-warm">
                {users.map((u) => {
                  const role = roleConfig[u.role] || roleConfig.admin;
                  return (
                    <tr key={u._id} className="hover:bg-ivory/50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                            <span className="text-xs font-semibold text-gold">{u.name.charAt(0).toUpperCase()}</span>
                          </div>
                          <div>
                            <p className="text-sm font-sans font-medium text-charcoal">{u.name}</p>
                            <p className="text-xs font-sans text-stone-dark md:hidden">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 hidden md:table-cell">
                        <span className="text-sm font-sans text-charcoal-light">{u.email}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-2xs font-sans font-semibold uppercase tracking-wide px-2 py-0.5 ${role.className}`}>
                          {role.label}
                        </span>
                      </td>
                      <td className="px-5 py-4 hidden lg:table-cell">
                        <span className="text-sm font-sans text-stone-dark">
                          {u.lastLogin ? formatDistanceToNow(new Date(u.lastLogin), { addSuffix: true }) : 'Never'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-2xs font-sans font-semibold uppercase tracking-wide px-2 py-0.5 ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-stone-warm text-stone-dark'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
