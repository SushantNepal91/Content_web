"use client";

// This file is imported only via next/dynamic with ssr:false,
// so it is safe to import Leaflet and react-leaflet here.
import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icons broken by webpack asset hashing
// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (L.Icon.Default as any).prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface ArticleSummary {
  _id: string;
  slug: string;
  title: string;
  excerpt?: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  category?: { slug?: string };
}

interface MapPoint {
  lat: number;
  lng: number;
  article: ArticleSummary;
}

interface LeafletMapProps {
  points: MapPoint[];
}

export default function LeafletMap({ points }: LeafletMapProps) {
  const center: [number, number] = [points[0].lat, points[0].lng];

  return (
    <MapContainer center={center} zoom={6} style={{ height: '100%', width: '100%' }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {points.map((p) => (
        <Marker key={p.article._id} position={[p.lat, p.lng]}>
          <Popup>
            <div className="max-w-xs">
              {p.article.featuredImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.article.featuredImage}
                  alt={p.article.featuredImageAlt || p.article.title}
                  className="w-full h-32 object-cover mb-2"
                />
              )}
              <h3 className="font-serif text-sm font-semibold">{p.article.title}</h3>
              {p.article.excerpt && (
                <p className="text-xs text-stone-dark">{p.article.excerpt}</p>
              )}
              <a
                href={`/${p.article?.category?.slug || 'story'}/${p.article.slug}`}
                className="text-xs text-gold mt-2 inline-block"
              >
                View story
              </a>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
