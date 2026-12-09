'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';

export default function FooterNewsletter() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message);
        setEmail('');
      } else {
        toast.error(data.error || 'Failed');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-0">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Your email"
        required
        className="flex-1 bg-ivory/10 border border-ivory/20 px-3 py-2 text-xs font-sans text-ivory placeholder-ivory/30 outline-none focus:border-gold transition-colors"
      />
      <button
        type="submit"
        disabled={loading}
        className="px-4 py-2 bg-gold text-charcoal text-xs font-sans font-semibold uppercase tracking-wide hover:bg-gold-light transition-colors disabled:opacity-60"
      >
        {loading ? '...' : 'Join'}
      </button>
    </form>
  );
}
