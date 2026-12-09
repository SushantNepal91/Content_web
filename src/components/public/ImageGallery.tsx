'use client';

import { useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { GalleryImage } from '@/types';
import SmartImage from '@/components/shared/SmartImage';
import Image from 'next/image';

interface Props {
  images: GalleryImage[];
  style?: 'grid' | 'masonry';
}

export default function ImageGallery({ images, style = 'grid' }: Props) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);
  const prev = () => setLightboxIndex((i) => (i !== null ? (i - 1 + images.length) % images.length : null));
  const next = () => setLightboxIndex((i) => (i !== null ? (i + 1) % images.length : null));

  return (
    <>
      {/* Gallery grid */}
      <div className={`my-8 ${style === 'masonry' ? 'columns-2 md:columns-3 gap-3' : 'grid grid-cols-2 md:grid-cols-3 gap-3'}`}>
        {images.map((image, index) => (
          <div
            key={index}
            className={`relative overflow-hidden cursor-pointer group ${style === 'masonry' ? 'mb-3 break-inside-avoid' : 'aspect-square'}`}
            onClick={() => openLightbox(index)}
          >
            <div className={style === 'masonry' ? 'relative' : 'relative w-full h-full'}>
              <Image
                src={image.url}
                alt={image.alt || `Gallery image ${index + 1}`}
                width={style === 'masonry' ? 400 : undefined}
                height={style === 'masonry' ? undefined : undefined}
                fill={style !== 'masonry'}
                className={`object-cover transition-transform duration-500 group-hover:scale-105 ${style === 'masonry' ? 'w-full h-auto' : ''}`}
                sizes="(max-width: 640px) 50vw, 33vw"
              />
            </div>
            <div className="absolute inset-0 bg-charcoal/0 group-hover:bg-charcoal/20 transition-colors duration-300" />
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-charcoal/95 flex items-center justify-center"
          onClick={closeLightbox}
        >
          <button
            onClick={(e) => { e.stopPropagation(); closeLightbox(); }}
            className="absolute top-6 right-6 text-ivory/70 hover:text-ivory"
          >
            <X size={24} />
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); prev(); }}
            className="absolute left-6 text-ivory/70 hover:text-ivory p-2"
          >
            <ChevronLeft size={32} />
          </button>

          <div
            className="relative max-w-4xl max-h-[85vh] mx-16"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={images[lightboxIndex].url}
              alt={images[lightboxIndex].alt || ''}
              width={1200}
              height={800}
              className="max-h-[85vh] w-auto h-auto object-contain"
            />
            {images[lightboxIndex].caption && (
              <p className="text-center text-sm font-sans text-ivory/60 mt-3 italic">
                {images[lightboxIndex].caption}
              </p>
            )}
          </div>

          <button
            onClick={(e) => { e.stopPropagation(); next(); }}
            className="absolute right-6 text-ivory/70 hover:text-ivory p-2"
          >
            <ChevronRight size={32} />
          </button>

          <div className="absolute bottom-6 text-center text-xs font-sans text-ivory/40">
            {lightboxIndex + 1} / {images.length}
          </div>
        </div>
      )}
    </>
  );
}
