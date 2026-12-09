import Link from 'next/link';
import { Instagram, Twitter, Facebook } from 'lucide-react';
import FooterNewsletter from './FooterNewsletter';

const footerNav = [
  { label: 'Hotels',       href: '/category/hotels' },
  { label: 'Restaurants',  href: '/category/restaurants' },
  { label: 'Cafés',        href: '/category/cafes' },
  { label: 'Food & Drink', href: '/category/food-drink' },
  { label: 'Stories',      href: '/category/stories' },
  { label: 'Destinations', href: '/category/destinations' },
  { label: 'About',        href: '/about' },
];

const footerLegal = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
  { label: 'Contact', href: '/contact' },
];

export default function Footer() {
  return (
    <footer className="bg-charcoal text-ivory/80 mt-24">
      <div className="max-w-wide mx-auto px-6 md:px-8 lg:px-12">
        {/* Main footer */}
        <div className="py-16 grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Brand */}
          <div className="col-span-1">
            <div className="flex flex-col leading-none mb-4">
              <span className="font-display text-2xl font-light tracking-widest uppercase text-ivory">
                The Palate
              </span>
              <span className="font-display text-xs font-light tracking-[0.4em] uppercase text-gold">
                Journal
              </span>
            </div>
            <p className="text-sm font-sans text-ivory/50 leading-relaxed max-w-xs mt-4">
              A premium editorial platform for hotel reviews, restaurant experiences, and culinary stories from around the world.
            </p>

            {/* Social */}
            <div className="flex items-center gap-4 mt-6">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"
                className="text-ivory/40 hover:text-gold transition-colors" aria-label="Instagram">
                <Instagram size={18} />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"
                className="text-ivory/40 hover:text-gold transition-colors" aria-label="Twitter">
                <Twitter size={18} />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"
                className="text-ivory/40 hover:text-gold transition-colors" aria-label="Facebook">
                <Facebook size={18} />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-xs font-sans font-semibold uppercase tracking-widest text-ivory/30 mb-6">
              Explore
            </h4>
            <nav className="flex flex-col gap-3">
              {footerNav.map((item) => (
                <Link key={item.href} href={item.href}
                  className="text-sm font-sans text-ivory/60 hover:text-ivory transition-colors">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-xs font-sans font-semibold uppercase tracking-widest text-ivory/30 mb-4">
              Newsletter
            </h4>
            <p className="text-sm font-sans text-ivory/50 leading-relaxed mb-4">
              Stories worth checking in for — delivered monthly.
            </p>
            <FooterNewsletter />
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-ivory/10 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs font-sans text-ivory/30">
            © {new Date().getFullYear()} The Palate Journal. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            {footerLegal.map((item) => (
              <Link key={item.href} href={item.href}
                className="text-xs font-sans text-ivory/30 hover:text-ivory/60 transition-colors">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
