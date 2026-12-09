"use client";

import { useEffect, useState } from 'react';

import 'leaflet/dist/leaflet.css';

const { MapContainer, TileLayer, Marker, Popup } = require('react-leaflet');
import L from 'leaflet';

// Fix default icon paths for Leaflet when used with webpack/Next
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
  content?: any[];
  hotelDetails?: any;
  restaurantDetails?: any;
  category?: { slug?: string };
}

function extractLatLngFromGoogleMapsLink(link: string): [number, number] | null {
  if (!link) return null;
  // Matches @lat,lng, or q=lat,lng
  const reAt = /@(-?\d+\.\d+),(-?\d+\.\d+)/;
  const reQ = /[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/;
  const m1 = link.match(reAt);
  if (m1) return [parseFloat(m1[1]), parseFloat(m1[2])];
  const m2 = link.match(reQ);
  if (m2) return [parseFloat(m2[1]), parseFloat(m2[2])];
  return null;
}

export default function DestinationsMapClient() {
  const [points, setPoints] = useState<Array<{ lat: number; lng: number; article: ArticleSummary }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        // Fetch categories to resolve the destinations category id
        const catRes = await fetch('/api/categories', { credentials: 'include' });
        const catJson = await catRes.json();
        const dest = (catJson.data || []).find((c: any) => c.slug === 'destinations');
        const categoryId = dest?._id;

        // Fetch articles in that category (if found) or type=travel
        const url = categoryId ? `/api/articles?category=${categoryId}&limit=200` : `/api/articles?type=travel&limit=200`;
        const res = await fetch(url, { credentials: 'include' });
        const json = await res.json();
        const items: ArticleSummary[] = json.data || [];

        const pts: any[] = [];

        for (const a of items) {
          // Try content blocks for infoData with lat/lng
          let lat: number | null = null;
          let lng: number | null = null;

          if (Array.isArray(a.content)) {
            for (const block of a.content) {
              if (block?.infoData?.lat && block?.infoData?.lng) {
                lat = parseFloat(block.infoData.lat);
                lng = parseFloat(block.infoData.lng);
                break;
              }
            }
          }

          // Fallback: try hotel/restaurant details googleMapsLink
          if ((!lat || !lng) && a.hotelDetails?.googleMapsLink) {
            const coords = extractLatLngFromGoogleMapsLink(a.hotelDetails.googleMapsLink);
            if (coords) {
              lat = coords[0];
              lng = coords[1];
            }
          }
          if ((!lat || !lng) && a.restaurantDetails?.googleMapsLink) {
            const coords = extractLatLngFromGoogleMapsLink(a.restaurantDetails.googleMapsLink);
            if (coords) {
              lat = coords[0];
              lng = coords[1];
            }
          }

          // Skip if no coords
          if (lat && lng) {
            pts.push({ lat, lng, article: a });
          }
        }

        if (mounted) setPoints(pts);
      } catch (err) {
        console.error('Failed to load destinations for map', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => { mounted = false; };
  }, []);

  if (loading) return <div className="py-6">Loading map…</div>;
  if (points.length === 0) return null;

  const center = [points[0].lat, points[0].lng] as [number, number];

  return (
    <div className="mb-8">
      <div className="h-80 md:h-96 rounded overflow-hidden">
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
                    <img src={p.article.featuredImage} alt={p.article.featuredImageAlt || p.article.title} className="w-full h-32 object-cover mb-2" />
                  )}
                  <h3 className="font-serif text-sm font-semibold">{p.article.title}</h3>
                  {p.article.excerpt && <p className="text-xs text-stone-dark">{p.article.excerpt}</p>}
                  <a href={`/${p.article?.category?.slug || 'story'}/${p.article.slug}`} className="text-xs text-gold mt-2 inline-block">View story</a>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
