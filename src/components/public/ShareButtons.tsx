'use client';

import { useState } from 'react';
import { Twitter, Facebook, Linkedin, Link2, Share2, Check } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
  url: string;
  title: string;
  large?: boolean;
}

export default function ShareButtons({ url, title, large = false }: Props) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const shareLinks = [
    {
      label: 'Twitter',
      icon: Twitter,
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    },
    {
      label: 'Facebook',
      icon: Facebook,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      label: 'LinkedIn',
      icon: Linkedin,
      href: `https://www.linkedin.com/shareArticle?mini=true&url=${encodedUrl}&title=${encodedTitle}`,
    },
  ];

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Link copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy link');
    }
  };

  const iconSize = large ? 16 : 14;
  const buttonClass = large
    ? 'p-2.5 text-charcoal-light hover:text-charcoal border border-stone-warm hover:border-charcoal transition-all duration-200'
    : 'p-1.5 text-charcoal-light hover:text-charcoal transition-colors';

  return (
    <div className="flex items-center gap-2">
      {shareLinks.map(({ label, icon: Icon, href }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass}
          aria-label={`Share on ${label}`}
        >
          <Icon size={iconSize} />
        </a>
      ))}
      <button
        onClick={copyLink}
        className={buttonClass}
        aria-label="Copy link"
      >
        {copied ? <Check size={iconSize} className="text-gold" /> : <Link2 size={iconSize} />}
      </button>
    </div>
  );
}
