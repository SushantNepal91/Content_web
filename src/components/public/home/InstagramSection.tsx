import Link from 'next/link';
import { Instagram, ExternalLink } from 'lucide-react';

export default function InstagramSection() {
  return (
    <section className="py-16 md:py-24 bg-charcoal">
      <div className="max-w-wide mx-auto px-6 md:px-8 lg:px-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10 md:mb-14 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Instagram size={16} className="text-gold" />
              <p className="text-2xs font-sans font-semibold uppercase tracking-widest text-gold">
                Instagram
              </p>
            </div>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold text-ivory">
              Follow our journey
            </h2>
          </div>
          <a
            href="https://instagram.com/palatejournal"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-sans font-medium uppercase tracking-widest text-ivory/50 hover:text-gold transition-colors"
          >
            <ExternalLink size={12} />
            @palatejournal
          </a>
        </div>

        {/* Grid of decorative tiles */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
          {[
            { label: 'Hotel Story', sublabel: 'Luxury & Design' },
            { label: 'Restaurant Review', sublabel: 'Fine Dining' },
            { label: 'Café Culture', sublabel: 'Morning Rituals' },
            { label: 'Travel Diary', sublabel: 'New Destinations' },
            { label: 'Food & Drink', sublabel: 'Culinary Arts' },
            { label: 'Behind the Story', sublabel: 'Editorial' },
          ].map((item, i) => (
            <a
              key={i}
              href="https://instagram.com/palatejournal"
              target="_blank"
              rel="noopener noreferrer"
              className="relative aspect-square bg-ivory/5 border border-ivory/10 flex flex-col items-center justify-center gap-2 group overflow-hidden hover:border-gold/40 transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-ivory/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <Instagram size={20} className="text-ivory/20 group-hover:text-gold/60 transition-colors duration-300" />
              <div className="text-center">
                <p className="text-xs font-sans font-medium text-ivory/50 group-hover:text-ivory/80 transition-colors">
                  {item.label}
                </p>
                <p className="text-2xs font-sans text-ivory/20 mt-0.5">{item.sublabel}</p>
              </div>
            </a>
          ))}
        </div>

        <p className="text-center mt-6 text-xs font-sans text-ivory/20">
          Add Instagram embed URLs through the CMS editor to display real posts here.
        </p>
      </div>
    </section>
  );
}
