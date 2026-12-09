'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Menu, X } from 'lucide-react';
import { useAuth } from '@/components/shared/AuthProvider';

const navItems = [
  { label: 'Hotels',       href: '/category/hotels' },
  { label: 'Restaurants',  href: '/category/restaurants' },
  { label: 'Cafés',        href: '/category/cafes' },
  { label: 'Food & Drink', href: '/category/food-drink' },
  // { label: 'Stories',      href: '/category/stories' },
  // { label: 'Destinations', href: '/category/destinations' },
  { label: 'About',        href: '/about' },
];

export default function Header() {
  const [isScrolled, setIsScrolled]     = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery]   = useState('');
  const [searchResults, setSearchResults] = useState<
    Array<{ _id: string; slug: string; title: string; category: { name: string; slug: string } }>
  >([]);

  const pathname       = usePathname();
  const { isAuthenticated } = useAuth();
  const searchRef      = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  /* ── scroll shadow ── */
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ── close on route change ── */
  useEffect(() => {
    setIsMobileOpen(false);
    setIsSearchOpen(false);
    setSearchQuery('');
  }, [pathname]);

  /* ── focus search input ── */
  useEffect(() => {
    if (isSearchOpen) searchInputRef.current?.focus();
  }, [isSearchOpen]);

  /* ── close search on outside click ── */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  /* ── live search ── */
  useEffect(() => {
    const t = setTimeout(async () => {
      if (searchQuery.length >= 2) {
        try {
          const res  = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}&limit=5`);
          const data = await res.json();
          if (data.success) setSearchResults(data.data);
        } catch { /* silent */ }
      } else {
        setSearchResults([]);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  /* ── active check: exact for /about, startsWith for categories ── */
  const isActive = (href: string) =>
    href === '/about' ? pathname === href : pathname.startsWith(href);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? 'bg-ivory/95 backdrop-blur-md border-b border-stone-warm/80 shadow-card'
            : 'bg-ivory/80 backdrop-blur-sm border-b border-stone-warm/50'
        }`}
      >
        <div className="max-w-wide mx-auto px-4 sm:px-6 md:px-8 lg:px-10">
          <div className="flex items-center justify-between h-16 md:h-[72px]">

            {/* ── Logo ── */}
            <Link href="/" className="flex-shrink-0 group mr-4 lg:mr-8" aria-label="Nepalese Palate Journal home">
              <div className="flex items-center gap-3">
                <span className="hidden sm:grid h-9 w-9 place-items-center border border-gold/70 rounded-full font-display text-sm text-gold transition-colors group-hover:border-gold-dark group-hover:text-gold-dark">
                  NPJ
                </span>
                <div className="flex flex-col leading-none">
                  <span className="font-display text-[17px] sm:text-[20px] md:text-[22px] font-medium tracking-[0.08em] text-charcoal group-hover:text-gold-dark transition-colors whitespace-nowrap">
                    Nepalese Palate
                  </span>
                  <span className="mt-1 font-sans text-[8px] sm:text-[9px] font-semibold tracking-[0.46em] uppercase text-gold">
                    Journal
                  </span>
                </div>
              </div>
            </Link>

            {/* ── Desktop nav ── */}
            <nav className="hidden 2xl:flex items-center justify-end gap-5 xl:gap-6 flex-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-7 text-[15px] xl:text-[12px] font-sans font-semibold tracking-[0.16em] uppercase whitespace-nowrap transition-colors duration-200 after:absolute after:left-0 after:right-0 after:-bottom-0 after:h-px after:bg-gold after:origin-left after:transition-transform after:duration-300 ${
                    isActive(item.href)
                      ? 'text-charcoal after:scale-x-100'
                      : 'text-charcoal-light hover:text-charcoal after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* ── Right actions ── */}
            <div className="flex items-center gap-1 sm:gap-2 ml-2 sm:ml-4">

              {/* Search */}
              <div ref={searchRef} className="relative">
                <button
                  onClick={() => setIsSearchOpen(!isSearchOpen)}
                  className="grid h-10 w-10 place-items-center rounded-full text-charcoal-light hover:bg-parchment hover:text-charcoal transition-colors"
                  aria-label={isSearchOpen ? 'Close search' : 'Open search'}
                >
                  {isSearchOpen ? <X size={18} /> : <Search size={18} />}
                </button>

                {isSearchOpen && (
                  <div className="absolute right-0 top-full mt-3 w-[calc(100vw-2rem)] max-w-96 bg-ivory border border-stone-warm shadow-elevated animate-slide-down">
                    <div className="p-4 border-b border-stone-warm">
                      <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Hotels, restaurants, stories…"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-transparent text-sm font-sans text-charcoal placeholder-stone-mid outline-none"
                      />
                    </div>

                    {searchResults.length > 0 && (
                      <div className="divide-y divide-stone-warm max-h-72 overflow-y-auto">
                        {searchResults.map((result) => (
                          <Link
                            key={result._id}
                            href={`/${result.category?.slug || 'story'}/${result.slug}`}
                            className="flex flex-col gap-0.5 px-4 py-3 hover:bg-parchment transition-colors"
                            onClick={() => setIsSearchOpen(false)}
                          >
                            <span className="text-2xs font-sans font-semibold uppercase tracking-widest text-gold">
                              {result.category?.name}
                            </span>
                            <span className="text-sm font-sans text-charcoal line-clamp-1">
                              {result.title}
                            </span>
                          </Link>
                        ))}
                        <Link
                          href={`/search?q=${encodeURIComponent(searchQuery)}`}
                          className="flex items-center gap-2 px-4 py-3 text-xs font-sans text-charcoal-light hover:text-charcoal transition-colors"
                          onClick={() => setIsSearchOpen(false)}
                        >
                          <Search size={11} />
                          All results for &ldquo;{searchQuery}&rdquo;
                        </Link>
                      </div>
                    )}

                    {searchQuery.length >= 2 && searchResults.length === 0 && (
                      <p className="px-4 py-3 text-xs font-sans text-stone-dark">No results found.</p>
                    )}
                  </div>
                )}
              </div>

              {/* Dashboard link (authenticated) */}
              {isAuthenticated && (
                <Link
                  href="/admin"
                  className="hidden md:inline-flex items-center text-[11px] font-sans font-semibold tracking-widest uppercase text-charcoal-light hover:text-charcoal transition-colors border border-stone-warm px-3 py-1.5 hover:border-charcoal"
                >
                  Dashboard
                </Link>
              )}

              {/* Mobile hamburger */}
              <button
                onClick={() => setIsMobileOpen(!isMobileOpen)}
                className="xl:hidden p-2 text-charcoal-light hover:text-charcoal transition-colors"
                aria-label="Toggle menu"
              >
                {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ── Mobile drawer ── */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 xl:hidden">
          {/* backdrop */}
          <div
            className="absolute inset-0 bg-charcoal/30 backdrop-blur-sm"
            onClick={() => setIsMobileOpen(false)}
          />

          {/* panel */}
          <div className="absolute right-0 top-0 h-full w-72 bg-ivory shadow-elevated flex flex-col animate-slide-down">
            {/* header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-stone-warm">
              <div className="flex flex-col leading-none">
                <span className="font-display text-lg font-light tracking-widest uppercase text-charcoal">
                  The Palate
                </span>
                <span className="font-display text-[10px] font-light tracking-[0.4em] uppercase text-gold">
                  Journal
                </span>
              </div>
              <button
                onClick={() => setIsMobileOpen(false)}
                className="p-1 text-charcoal-light hover:text-charcoal"
              >
                <X size={18} />
              </button>
            </div>

            {/* nav links */}
            <nav className="flex-1 px-6 py-6 flex flex-col gap-1 overflow-y-auto">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center py-3 text-base font-serif font-medium border-b border-stone-warm/50 transition-colors ${
                    isActive(item.href)
                      ? 'text-gold'
                      : 'text-charcoal hover:text-gold'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* footer */}
            <div className="px-6 py-5 border-t border-stone-warm">
              {isAuthenticated ? (
                <Link
                  href="/admin"
                  className="block text-sm font-sans font-medium text-charcoal-light hover:text-charcoal transition-colors"
                >
                  Admin Dashboard →
                </Link>
              ) : (
                <Link
                  href="/admin/login"
                  className="block text-sm font-sans font-medium text-charcoal-light hover:text-charcoal transition-colors"
                >
                  Staff Sign In →
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
