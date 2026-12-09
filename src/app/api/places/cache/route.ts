export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Article from '@/models/Article';
import { getPlaceDetailsByCoords } from '@/lib/places/nominatim';
import { parseLatLngFromGoogleMapsLink } from '@/utils/geo';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { articleId } = body;
    if (!articleId) return NextResponse.json({ success: false, error: 'articleId required' }, { status: 400 });

    const article = await Article.findById(articleId);
    if (!article) return NextResponse.json({ success: false, error: 'Article not found' }, { status: 404 });

    // Prefer googleMapsLink on the article (content blocks -> hotelDetails -> restaurantDetails), then fall back to stored location
    let lat: number | undefined;
    let lng: number | undefined;

    if (Array.isArray(article.content)) {
      for (const block of article.content) {
        if (block?.infoData?.googleMapsLink) {
          const coords = parseLatLngFromGoogleMapsLink(block.infoData.googleMapsLink);
          if (coords) { lat = coords.lat; lng = coords.lng; break; }
        }
      }
    }

    if ((!lat || !lng) && article.hotelDetails?.googleMapsLink) {
      const coords = parseLatLngFromGoogleMapsLink(article.hotelDetails.googleMapsLink);
      if (coords) { lat = coords.lat; lng = coords.lng; }
    }
    if ((!lat || !lng) && article.restaurantDetails?.googleMapsLink) {
      const coords = parseLatLngFromGoogleMapsLink(article.restaurantDetails.googleMapsLink);
      if (coords) { lat = coords.lat; lng = coords.lng; }
    }

    // fallback to saved location
    if ((!lat || !lng) && article.location?.lat && article.location?.lng) {
      lat = article.location.lat as number;
      lng = article.location.lng as number;
    }

    if (!lat || !lng) return NextResponse.json({ success: false, error: 'No coordinates available on article' }, { status: 400 });

    const details = await getPlaceDetailsByCoords(lat, lng);

    article.placeDetails = details;
    if (!article.location) article.location = { lat, lng, label: article.title };
    await article.save();

    return NextResponse.json({ success: true, data: { placeDetails: details } });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || String(err) }, { status: 500 });
  }
}
