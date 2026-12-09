import { connectDB } from '@/lib/db/mongoose';
import Article from '@/models/Article';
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
      const article = await Article.findById(id).lean() as import('@/models/Article').IArticleDocument | null;
      if (!article) continue;

      // Prefer googleMapsLink (content -> hotelDetails -> restaurantDetails)
      let lat: number | undefined;
      let lng: number | undefined;

      if (Array.isArray(article.content)) {
        for (const block of article.content as Record<string, any>[]) {
          if (block?.infoData?.googleMapsLink) {
            const coords = parseLatLngFromGoogleMapsLink(block.infoData.googleMapsLink as string);
            if (coords) { lat = coords.lat; lng = coords.lng; break; }
          }
        }
      }

      const hotelDetails = article.hotelDetails as Record<string, any> | undefined;
      const restaurantDetails = article.restaurantDetails as Record<string, any> | undefined;

      if ((!lat || !lng) && hotelDetails?.googleMapsLink) {
        const coords = parseLatLngFromGoogleMapsLink(hotelDetails.googleMapsLink as string);
        if (coords) { lat = coords.lat; lng = coords.lng; }
      }
      if ((!lat || !lng) && restaurantDetails?.googleMapsLink) {
        const coords = parseLatLngFromGoogleMapsLink(restaurantDetails.googleMapsLink as string);
        if (coords) { lat = coords.lat; lng = coords.lng; }
      }

      // fallback to stored location
      if ((!lat || !lng) && article.location?.lat && article.location?.lng) {
        lat = article.location.lat;
        lng = article.location.lng;
      }

      if (lat && lng) {
        try {
          const details = await getPlaceDetailsByCoords(lat, lng);
          await Article.findByIdAndUpdate(id, { $set: { placeDetails: details, 'location.lat': lat, 'location.lng': lng } });
        } catch (e) {
          console.error('Queue: failed to fetch place details', e);
        }
      } else {
        // remove stale placeDetails
        await Article.findByIdAndUpdate(id, { $unset: { placeDetails: '' } });
      }

    } catch (e) {
      console.error('Queue worker error', e);
    }
    // polite delay to avoid hammering nominatim
    await new Promise((r) => setTimeout(r, 500));
  }
  running = false;
}

// Start the worker if module is loaded and queue has items (handles hot reload)
if (queue.length > 0 && !running) runWorker();

export default {};
