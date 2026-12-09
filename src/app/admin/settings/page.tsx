'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/shared/AuthProvider';
import { useRouter } from 'next/navigation';
import { Save, Settings } from 'lucide-react';
import toast from 'react-hot-toast';

interface SiteSettings {
  siteName: string;
  tagline?: string;
  description?: string;
  logoUrl?: string;
  contactEmail?: string;
  analyticsId?: string;
  footerText?: string;
  socialLinks?: {
    instagram?: string;
    twitter?: string;
    facebook?: string;
    pinterest?: string;
  };
}

export default function SettingsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [settings, setSettings] = useState<SiteSettings>({
    siteName: 'The Palate Journal',
  });
  const [isFetching, setIsFetching] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isLoading && user?.role !== 'super_admin') {
      router.push('/admin');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    fetch('/api/settings', { credentials: 'include' })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setSettings(data.data);
      })
      .finally(() => setIsFetching(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) toast.success('Settings saved');
      else toast.error(data.error || 'Failed');
    } catch {
      toast.error('Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

  const update = (key: string, value: string) => setSettings((s) => ({ ...s, [key]: value }));
  const updateSocial = (key: string, value: string) =>
    setSettings((s) => ({ ...s, socialLinks: { ...s.socialLinks, [key]: value } }));

  if (isFetching) return <div className="flex items-center justify-center h-64"><div className="w-6 h-6 border-2 border-gold/30 border-t-gold rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-ivory/50">
      <div className="bg-white border-b border-stone-warm px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Settings size={20} className="text-gold" />
          <h1 className="font-serif text-2xl font-semibold text-charcoal">Site Settings</h1>
        </div>
        <button
          form="settings-form"
          type="submit"
          disabled={isSaving}
          className="flex items-center gap-2 px-5 py-2.5 bg-charcoal text-ivory text-sm font-sans font-medium hover:bg-charcoal-soft transition-colors disabled:opacity-50"
        >
          <Save size={16} />
          {isSaving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      <form id="settings-form" onSubmit={handleSave} className="p-8 max-w-2xl space-y-8">
        {/* General */}
        <section className="bg-white border border-stone-warm p-6">
          <h2 className="font-serif text-lg font-semibold text-charcoal mb-5">General</h2>
          <div className="space-y-4">
            {[
              { key: 'siteName', label: 'Site Name', required: true },
              { key: 'tagline', label: 'Tagline' },
              { key: 'description', label: 'Site Description' },
              { key: 'logoUrl', label: 'Logo URL' },
              { key: 'contactEmail', label: 'Contact Email', type: 'email' },
              { key: 'analyticsId', label: 'Google Analytics ID' },
            ].map(({ key, label, required, type }) => (
              <div key={key}>
                <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-1">
                  {label}{required && ' *'}
                </label>
                <input
                  type={type || 'text'}
                  value={(settings as unknown as Record<string, string>)[key] || ''}
                  onChange={(e) => update(key, e.target.value)}
                  required={required}
                  className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Social links */}
        <section className="bg-white border border-stone-warm p-6">
          <h2 className="font-serif text-lg font-semibold text-charcoal mb-5">Social Links</h2>
          <div className="space-y-4">
            {[
              { key: 'instagram', label: 'Instagram URL' },
              { key: 'twitter', label: 'Twitter URL' },
              { key: 'facebook', label: 'Facebook URL' },
              { key: 'pinterest', label: 'Pinterest URL' },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className="block text-2xs font-sans font-semibold uppercase tracking-widest text-stone-dark mb-1">
                  {label}
                </label>
                <input
                  type="url"
                  value={settings.socialLinks?.[key as keyof typeof settings.socialLinks] || ''}
                  onChange={(e) => updateSocial(key, e.target.value)}
                  placeholder="https://..."
                  className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <section className="bg-white border border-stone-warm p-6">
          <h2 className="font-serif text-lg font-semibold text-charcoal mb-4">Footer Text</h2>
          <textarea
            value={settings.footerText || ''}
            onChange={(e) => update('footerText', e.target.value)}
            rows={3}
            className="w-full text-sm font-sans border border-stone-warm bg-ivory/50 px-3 py-2 outline-none focus:border-charcoal resize-none"
          />
        </section>
      </form>
    </div>
  );
}
