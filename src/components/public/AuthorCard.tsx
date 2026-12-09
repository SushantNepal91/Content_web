import SmartImage from '@/components/shared/SmartImage';
import Link from 'next/link';
import { Globe, Instagram, Twitter } from 'lucide-react';
import { IUser } from '@/types';

interface Props {
  author: Partial<IUser>;
}

export default function AuthorCard({ author }: Props) {
  const instagram = author.socialLinks?.instagram;
  const instagramHandle = instagram
    ? `@${instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/$/, '').split('/')[0]}`
    : '';

  return (
    <div className="bg-parchment border border-stone-warm p-6 md:p-8 flex gap-5 md:gap-8">
      {/* Avatar */}
      {author.avatar && (
        <div className="flex-shrink-0">
          <div className="relative w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden">
            <SmartImage src={author.avatar} alt={author.name || ''} fill sizes="80px" className="object-cover" />
          </div>
        </div>
      )}

      {/* Info */}
      <div className="flex-1">
        <p className="text-2xs font-sans font-semibold uppercase tracking-widest text-gold mb-1">
          Written by
        </p>
        <h3 className="font-serif text-xl font-semibold text-charcoal mb-1">
          {author.name}
        </h3>
        {instagramHandle && (
          <p className="text-xs font-sans text-gold mb-2">{instagramHandle}</p>
        )}
        {author.bio && (
          <p className="text-sm font-sans text-charcoal-light leading-relaxed mb-3 max-w-lg">
            {author.bio}
          </p>
        )}

        {/* Social links */}
        <div className="flex items-center gap-3">
          {author.website && (
            <a
              href={author.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-stone-dark hover:text-charcoal transition-colors"
              aria-label="Website"
            >
              <Globe size={14} />
            </a>
          )}
          {author.socialLinks?.instagram && (
            <a
              href={author.socialLinks.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="text-stone-dark hover:text-charcoal transition-colors"
              aria-label="Instagram"
            >
              <Instagram size={14} />
            </a>
          )}
          {author.socialLinks?.twitter && (
            <a
              href={author.socialLinks.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="text-stone-dark hover:text-charcoal transition-colors"
              aria-label="Twitter"
            >
              <Twitter size={14} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
