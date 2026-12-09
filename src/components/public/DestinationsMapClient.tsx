"use client";

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

// Load the actual Leaflet map only on the client — Leaflet requires browser APIs
const LeafletMap = dynamic(() => import('./LeafletMap'), { ssr: false });

interface ArticleSummary {
  _id: string;
  slug: string;
  title: string;
  excerpt?: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  content?: Record<string, unknown>[];
  hotelDetails?: Record<string, unknown>;
  restaurantDetails?: Record<string, unknown>;
  category?: { slug?: string };
}

interface MapPoint {
  lat: number;
  lng: number;
  article: ArticleSummary;
}

function extractLatLngFromGoogleMapsLink(link: string): [number, number] | null {
  if (!link) return null;
  const reAt = /@(-?\d+\.\d+),(-?\d+\.\d+)/;
  const reQ = /[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/;
  const m1 = link.match(reAt);
  if (m1) return [parseFloat(m1[1]), parseFloat(m1[2])];
  const m2 = link.match(reQ);
  if (m2) return [parseFloat(m2[1]), parseFloat(m2[2])];
  return null;
}

export default function DestinationsMapClient() {
  const [points, setPoints] = useState<MapPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const catRes = await fetch('/api/categories', { credentials: 'include' });
        const catJson = await catRes.json();
        const dest = (catJson.data || []).find((c: { slug: string }) => c.slug === 'destinations');
        const categoryId = dest?._id;

        const url = categoryId
          ? `/api/articles?category=${categoryId}&limit=200`
          : `/api/articles?type=travel&limit=200`;

        const res = await fetch(url, { credentials: 'include' });
        const json = await res.json();
        const items: ArticleSummary[] = json.data || [];

        const pts: MapPoint[] = [];

        for (const a of items) {
          let lat: number | null = null;
          let lng: number | null = null;

          // Try infoData blocks first
          if (Array.isArray(a.content)) {
            for (const block of a.content) {
              const infoData = block?.infoData as Record<string, unknown> | undefined;
              if (infoData?.lat && infoData?.lng) {
                lat = parseFloat(String(infoData.lat));
                lng = parseFloat(String(infoData.lng));
                break;
              }
            }
          }

          // Fallback: hotel/restaurant googleMapsLink
          if (!lat || !lng) {
            const hotelLink = a.hotelDetails?.googleMapsLink as string | undefined;
            if (hotelLink) {
              const coords = extractLatLngFromGoogleMapsLink(hotelLink);
              if (coords) { lat = coords[0]; lng = coords[1]; }
            }
          }
          if (!lat || !lng) {
            const restLink = a.restaurantDetails?.googleMapsLink as string | undefined;
            if (restLink) {
              const coords = extractLatLngFromGoogleMapsLink(restLink);
              if (coords) { lat = coords[0]; lng = coords[1]; }
            }
          }

          if (lat && lng) pts.push({ lat, lng, article: a });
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

  if (loading) return <div className="py-6 text-sm font-sans text-charcoal-light">Loading map…</div>;
  if (points.length === 0) return null;

  return (
    <div className="mb-8">
      <div className="h-80 md:h-96 rounded overflow-hidden">
        <LeafletMap points={points} />
      </div>
    </div>
  );
}
