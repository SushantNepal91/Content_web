import { connectDB } from '@/lib/db/mongoose';
import Article, { IArticleDocument } from '@/models/Article';
import { parseLatLngFromGoogleMapsLink } from '@/utils/geo';
import { getPlaceDetailsByCoords } from '@/lib/places/nominatim';

const queue: string[] = [];
let running = false;

export function enqueuePlaceCache(articleId: string) {
  if (!articleId) return;
  if (!queue.includes(articleId)) queue.push(articleId);
  if (!running) runWorker();
}

async function runWorker() {
  running = true;
  while (queue.length > 0) {
    const id = queue.shift();
    if (!id) continue;
    try {
      await connectDB();

      // Cast explicitly — .lean() with no generic returns a union type that
      // TypeScript cannot narrow, so we assert the shape we know it has.
      const article = (await Article.findById(id).lean()) as IArticleDocument | null;
      if (!article) continue;

      let lat: number | undefined;
      let lng: number | undefined;

      // Check content blocks for infoData googleMapsLink
      const content = article.content as unknown as Record<string, unknown>[];
      if (Array.isArray(content)) {
        for (const block of content) {
          const infoData = block?.infoData as Record<string, unknown> | undefined;
          if (infoData?.googleMapsLink) {
            const coords = parseLatLngFromGoogleMapsLink(infoData.googleMapsLink as string);
            if (coords) { lat = coords.lat; lng = coords.lng; break; }
          }
        }
      }

      // Fall back to hotelDetails / restaurantDetails
      const hotelDetails = article.hotelDetails as Record<string, unknown> | undefined;
      const restaurantDetails = article.restaurantDetails as Record<string, unknown> | undefined;

      if ((!lat || !lng) && hotelDetails?.googleMapsLink) {
        const coords = parseLatLngFromGoogleMapsLink(hotelDetails.googleMapsLink as string);
        if (coords) { lat = coords.lat; lng = coords.lng; }
      }
      if ((!lat || !lng) && restaurantDetails?.googleMapsLink) {
        const coords = parseLatLngFromGoogleMapsLink(restaurantDetails.googleMapsLink as string);
        if (coords) { lat = coords.lat; lng = coords.lng; }
      }

      // Fall back to stored location coordinates
      if ((!lat || !lng) && article.location?.lat && article.location?.lng) {
        lat = article.location.lat;
        lng = article.location.lng;
      }

      if (lat && lng) {
        try {
          const details = await getPlaceDetailsByCoords(lat, lng);
          await Article.findByIdAndUpdate(id, {
            $set: { placeDetails: details, 'location.lat': lat, 'location.lng': lng },
          });
        } catch (e) {
          console.error('Queue: failed to fetch place details', e);
        }
      } else {
        await Article.findByIdAndUpdate(id, { $unset: { placeDetails: '' } });
      }
    } catch (e) {
      console.error('Queue worker error', e);
    }

    // Polite delay — Nominatim usage policy requires max 1 req/sec
    await new Promise((r) => setTimeout(r, 1000));
  }
  running = false;
}

if (queue.length > 0 && !running) runWorker();

export default {};
