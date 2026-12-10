import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-ivory flex flex-col items-center justify-center px-6 text-center">
      <div className="flex flex-col leading-none mb-8">
        <span className="font-display text-2xl font-light tracking-widest uppercase text-charcoal">
          Nepalese Food Critic
        </span>
        <span className="font-display text-xs font-light tracking-[0.4em] uppercase text-gold">
          Journal
        </span>
      </div>

      <h1 className="font-display text-8xl md:text-9xl font-light text-stone-warm mb-4">404</h1>

      <h2 className="font-serif text-2xl md:text-3xl font-semibold text-charcoal mb-4">
        Story not found
      </h2>

      <p className="font-sans text-base text-charcoal-light max-w-sm leading-relaxed mb-8">
        The page you&apos;re looking for has moved, been removed, or never existed. Perhaps browse our latest stories instead.
      </p>

      <div className="flex items-center gap-4">
        <Link href="/" className="btn-primary">
          Go Home
        </Link>
        <Link href="/category/stories" className="btn-secondary">
          Browse Stories
        </Link>
      </div>
    </div>
  );
}
