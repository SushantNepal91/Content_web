/**
 * SmartImage — uses next/image for local /uploads/ paths,
 * plain <img> for all external URLs.
 * This avoids next.config.js hostname whitelisting issues entirely.
 */
import NextImage from 'next/image';

interface Props {
  src: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
  style?: React.CSSProperties;
}

function isLocal(src: string): boolean {
  return src.startsWith('/') || src.startsWith('./');
}

export default function SmartImage({
  src,
  alt,
  fill,
  width,
  height,
  className,
  sizes,
  priority,
  style,
}: Props) {
  if (!src) return null;

  // Use next/image only for local uploads (fully controlled paths)
  if (isLocal(src)) {
    if (fill) {
      return (
        <NextImage
          src={src}
          alt={alt}
          fill
          className={className}
          sizes={sizes}
          priority={priority}
          style={style}
        />
      );
    }
    return (
      <NextImage
        src={src}
        alt={alt}
        width={width ?? 1200}
        height={height ?? 800}
        className={className}
        sizes={sizes}
        priority={priority}
        style={style}
      />
    );
  }

  // External URLs — plain <img>, no domain restriction
  if (fill) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className={className}
        loading={priority ? 'eager' : 'lazy'}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', ...style }}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      style={style}
    />
  );
}
