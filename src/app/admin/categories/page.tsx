'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, X, Check } from 'lucide-react';
import toast from 'react-hot-toast';

interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  color?: string;
  articleCount: number;
  isActive: boolean;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', description: '', color: '#C9A84C' });

  const fetch_ = () => {
    fetch('/api/categories?active=false', { credentials: 'include' })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setCategories(data.data);
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => { fetch_(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) return;

    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Category created');
        setForm({ name: '', description: '', color: '#C9A84C' });
        setShowForm(false);
        fetch_();
      } else {
        toast.error(data.error || 'Failed');
      }
    } catch {
      toast.error('Failed');
    }
  };

  return (
    <div className="min-h-screen bg-ivory/50">
      <div className="bg-white border-b border-stone-warm px-8 py-5 flex items-center justify-between">
        <h1 className="font-serif text-2xl font-semibold text-charcoal">Categories</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-5 py-2.5 bg-charcoal text-ivory text-sm font-sans font-medium hover:bg-charcoal-soft transition-colors"
        >
          <Plus size={16} />
          New Category
        </button>
      </div>

      <div className="p-8">
        {/* Add form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="bg-white border border-stone-warm p-6 mb-6">
            <h3 className="font-serif text-lg font-semibold text-charcoal mb-4">New Category</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-1">Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  required
                  className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
                />
              </div>
              <div>
                <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-1">Description</label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
                />
              </div>
              <div>
                <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-1">Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={form.color}
                    onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
                    className="w-10 h-9 border border-stone-warm cursor-pointer"
                  />
                  <input
                    type="text"
                    value={form.color}
                    onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
                    className="flex-1 text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button type="submit" className="px-5 py-2 bg-charcoal text-ivory text-sm font-sans font-medium hover:bg-charcoal-soft">
                Create Category
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2 border border-stone-warm text-charcoal-light text-sm font-sans hover:border-charcoal">
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Table */}
        <div className="bg-white border border-stone-warm overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="w-6 h-6 border-2 border-gold/30 border-t-gold rounded-full animate-spin mx-auto" />
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-stone-warm">
                  <th className="px-5 py-3 text-left text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark">Name</th>
                  <th className="px-5 py-3 text-left text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark hidden md:table-cell">Slug</th>
                  <th className="px-5 py-3 text-left text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark">Articles</th>
                  <th className="px-5 py-3 text-left text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-warm">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-ivory/50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color || '#C9A84C' }} />
                        <span className="font-serif text-base font-medium text-charcoal">{cat.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 hidden md:table-cell">
                      <code className="text-xs font-mono text-stone-dark bg-parchment px-2 py-0.5">{cat.slug}</code>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm font-sans text-charcoal-light">{cat.articleCount}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-2xs font-sans font-semibold uppercase tracking-wide px-2 py-0.5 ${cat.isActive ? 'bg-green-100 text-green-700' : 'bg-stone-warm text-stone-dark'}`}>
                        {cat.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
