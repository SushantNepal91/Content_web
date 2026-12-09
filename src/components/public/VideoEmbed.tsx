'use client';

interface Props {
  url: string;
  type?: 'youtube' | 'vimeo' | 'direct';
  title?: string;
}

function getEmbedUrl(url: string, type?: string): string {
  if (type === 'youtube' || url.includes('youtube.com') || url.includes('youtu.be')) {
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]+)/);
    if (match) return `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1`;
  }

  if (type === 'vimeo' || url.includes('vimeo.com')) {
    const match = url.match(/vimeo\.com\/(\d+)/);
    if (match) return `https://player.vimeo.com/video/${match[1]}?title=0&byline=0`;
  }

  return url;
}

export default function VideoEmbed({ url, type, title }: Props) {
  const embedUrl = getEmbedUrl(url, type);
  const isDirect = type === 'direct' || (!url.includes('youtube') && !url.includes('vimeo'));

  if (isDirect) {
    return (
      <figure className="my-8">
        <video
          src={url}
          controls
          className="w-full max-h-[560px] bg-charcoal"
          preload="metadata"
        >
          Your browser does not support video playback.
        </video>
        {title && (
          <figcaption className="text-xs font-sans text-stone-dark italic mt-2 text-center">
            {title}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <figure className="my-8">
      <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
        <iframe
          src={embedUrl}
          title={title || 'Video'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
          loading="lazy"
        />
      </div>
      {title && (
        <figcaption className="text-xs font-sans text-stone-dark italic mt-2 text-center">
          {title}
        </figcaption>
      )}
    </figure>
  );
}
