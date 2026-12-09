'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowRight } from 'lucide-react';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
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
        toast.error(data.error || 'Failed to subscribe');
      }
    } catch {
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="py-20 md:py-28 bg-charcoal">
      <div className="max-w-wide mx-auto px-6 md:px-8 lg:px-12">
        <div className="max-w-xl mx-auto text-center">
          {/* Decorative line */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <div className="h-px w-12 bg-gold/40" />
            <span className="text-2xs font-sans font-semibold uppercase tracking-widest text-gold">
              Newsletter
            </span>
            <div className="h-px w-12 bg-gold/40" />
          </div>

          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-light italic text-ivory leading-tight mb-4">
            Stories worth checking in for.
          </h2>

          <p className="text-sm font-sans text-ivory/50 leading-relaxed mb-10">
            Curated hotel reviews, restaurant discoveries, and culinary stories delivered to your inbox every month.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-0 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              required
              className="flex-1 bg-ivory/10 border border-ivory/20 px-5 py-3.5 text-sm font-sans text-ivory placeholder-ivory/30 outline-none focus:border-gold transition-colors"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center justify-center gap-2 px-6 py-3.5 bg-gold text-charcoal text-xs font-sans font-semibold uppercase tracking-widest hover:bg-gold-light transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Subscribing...' : (
                <>
                  Subscribe
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>

          <p className="text-xs font-sans text-ivory/20 mt-4">
            No spam. Unsubscribe anytime.
          </p>
        </div>
      </div>
    </section>
  );
}
