'use client';

import { useEffect, useRef } from 'react';
import { Instagram } from 'lucide-react';

interface Props {
  url: string;
}

function extractInstagramId(url: string): { id: string; type: 'p' | 'reel' | 'tv' } | null {
  const patterns = [
    { regex: /instagram\.com\/p\/([A-Za-z0-9_-]+)/, type: 'p' as const },
    { regex: /instagram\.com\/reel\/([A-Za-z0-9_-]+)/, type: 'reel' as const },
    { regex: /instagram\.com\/tv\/([A-Za-z0-9_-]+)/, type: 'tv' as const },
  ];

  for (const { regex, type } of patterns) {
    const match = url.match(regex);
    if (match) return { id: match[1], type };
  }

  return null;
}

export default function InstagramEmbed({ url }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load Instagram embed script
    if (typeof window !== 'undefined') {
      const script = document.createElement('script');
      script.src = 'https://www.instagram.com/embed.js';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if ((window as unknown as { instgrm?: { Embeds?: { process(): void } } }).instgrm?.Embeds) {
          (window as unknown as { instgrm: { Embeds: { process(): void } } }).instgrm.Embeds.process();
        }
      };
      document.body.appendChild(script);

      return () => {
        document.body.removeChild(script);
      };
    }
  }, [url]);

  const parsed = extractInstagramId(url);
  if (!parsed) {
    return (
      <div className="my-8 p-6 bg-parchment border border-stone-warm flex items-center gap-3">
        <Instagram size={20} className="text-stone-dark" />
        <div>
          <p className="text-sm font-sans text-charcoal">Invalid Instagram URL</p>
          <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-gold hover:underline">
            {url}
          </a>
        </div>
      </div>
    );
  }

  const embedUrl = `https://www.instagram.com/${parsed.type === 'reel' ? 'reel' : parsed.type === 'tv' ? 'tv' : 'p'}/${parsed.id}/embed/`;

  return (
    <div ref={containerRef} className="instagram-embed-container my-8" data-url={url}>
      <blockquote
        className="instagram-media"
        data-instgrm-permalink={`https://www.instagram.com/${parsed.type === 'reel' ? 'reel' : parsed.type === 'tv' ? 'tv' : 'p'}/${parsed.id}/`}
        data-instgrm-version="14"
        style={{ maxWidth: '540px', width: '100%', margin: '0 auto' }}
      >
        <div style={{ padding: '16px' }}>
          <a
            href={`https://www.instagram.com/${parsed.type}/${parsed.id}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm font-sans text-charcoal hover:underline"
          >
            <Instagram size={16} className="text-gold" />
            View on Instagram
          </a>
        </div>
      </blockquote>
    </div>
  );
}
