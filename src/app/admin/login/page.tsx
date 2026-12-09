'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/shared/AuthProvider';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace('/admin');
    }
  }, [isAuthenticated, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await login(email, password);

    if (result.success) {
      router.push('/admin');
    } else {
      setError(result.error || 'Login failed');
    }

    setIsLoading(false);
  };

  if (authLoading) return null;

  return (
    <div className="min-h-screen bg-charcoal flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-16 border-r border-ivory/10">
        <div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-3xl font-light tracking-widest uppercase text-ivory">
              The Palate
            </span>
            <span className="font-display text-sm font-light tracking-[0.4em] uppercase text-gold">
              Journal
            </span>
          </div>
        </div>

        <div>
          <p className="font-display text-5xl font-light italic text-ivory/80 leading-tight mb-4">
            Every great story begins with a single word.
          </p>
          <p className="text-sm font-sans text-ivory/30">
            Premium editorial CMS for hospitality storytelling.
          </p>
        </div>

        <div className="text-xs font-sans text-ivory/20">
          © {new Date().getFullYear()} The Palate Journal
        </div>
      </div>

      {/* Right panel — login form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex flex-col leading-none mb-12 lg:hidden">
            <span className="font-display text-2xl font-light tracking-widest uppercase text-ivory">
              The Palate
            </span>
            <span className="font-display text-xs font-light tracking-[0.4em] uppercase text-gold">
              Journal
            </span>
          </div>

          <div className="mb-10">
            <h1 className="font-serif text-3xl font-semibold text-ivory mb-2">
              Welcome back
            </h1>
            <p className="text-sm font-sans text-ivory/40">
              Sign in to access the editorial dashboard.
            </p>
          </div>

          {error && (
            <div className="bg-terracotta/20 border border-terracotta/40 text-terracotta-light text-sm font-sans px-4 py-3 mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-xs font-sans font-medium uppercase tracking-widest text-ivory/40 mb-2">
                Email
              </label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ivory/30" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder="admin@example.com"
                  className="w-full bg-ivory/5 border border-ivory/10 pl-9 pr-4 py-3 text-sm font-sans text-ivory placeholder-ivory/20 outline-none focus:border-gold transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-sans font-medium uppercase tracking-widest text-ivory/40 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ivory/30" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full bg-ivory/5 border border-ivory/10 pl-9 pr-10 py-3 text-sm font-sans text-ivory placeholder-ivory/20 outline-none focus:border-gold transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ivory/30 hover:text-ivory/60"
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-gold text-charcoal text-sm font-sans font-semibold uppercase tracking-widest hover:bg-gold-light transition-colors disabled:opacity-50 mt-2"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-xs font-sans text-ivory/20 mt-6 text-center">
            This area is restricted to authorized staff only.
          </p>
        </div>
      </div>
    </div>
  );
}
