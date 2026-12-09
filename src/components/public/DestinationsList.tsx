"use client";

import { useEffect, useState } from 'react';

interface DestItem {
  _id: string;
  title: string;
  slug: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  location?: { lat: number; lng: number; label?: string };
  placeDetails?: any;
  category?: { slug?: string };
}

export default function DestinationsList() {
  const [items, setItems] = useState<DestItem[] | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch('/api/destinations')
      .then((r) => r.json())
      .then((j) => {
        if (mounted && j.success) setItems(j.data || []);
      })
      .catch(() => { if (mounted) setItems([]); });
    return () => { mounted = false; };
  }, []);

  if (!items) return <div className="py-6">Loading destinations…</div>;
  if (items.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-6">
      {items.map((it) => (
        <div key={it._id} className="flex gap-4 p-4 border rounded bg-white">
          <div className="w-36 h-28 flex-shrink-0 overflow-hidden rounded">
            {it.featuredImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={it.featuredImage} alt={it.featuredImageAlt || (it.placeDetails?.name || it.title)} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-stone-100 flex items-center justify-center text-sm">No image</div>
            )}
          </div>
          <div className="flex-1">
            <h3 className="font-serif text-lg font-semibold">{it.placeDetails?.name || it.title}</h3>
            {it.placeDetails?.display_name && <p className="text-sm text-stone-600">{it.placeDetails.display_name}</p>}
            {it.placeDetails?.address && (
              <p className="text-sm mt-1">{Object.values(it.placeDetails.address).filter(Boolean).join(', ')}</p>
            )}
            <div className="mt-2 flex gap-2 flex-wrap">
              {it.placeDetails?.osm_type && <span className="text-xs bg-stone-100 px-2 py-1 rounded">{it.placeDetails.osm_type}</span>}
              {it.placeDetails?.raw?.category && <span className="text-xs bg-stone-100 px-2 py-1 rounded">{it.placeDetails.raw.category}</span>}
              {it.placeDetails?.raw?.type && <span className="text-xs bg-stone-100 px-2 py-1 rounded">{it.placeDetails.raw.type}</span>}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={async () => {
                  try {
                    const res = await fetch('/api/places/cache', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ articleId: it._id }),
                    });
                    const j = await res.json();
                    if (j.success) {
                      // optimistic update: replace this item's placeDetails
                      setItems((cur) => cur?.map((c) => (c._id === it._id ? { ...c, placeDetails: j.data.placeDetails } : c)) || null);
                    } else {
                      console.error('cache failed', j.error);
                    }
                  } catch (e) {
                    console.error(e);
                  }
                }}
                className="text-xs px-2 py-1 bg-stone-100 rounded"
              >
                Refresh details
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
