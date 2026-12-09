/**
 * Backfill article.location from available googleMapsLink fields.
 * Usage: MONGODB_URI="<uri>" node scripts/backfillLocations.js
 */
const mongoose = require('mongoose');
const fs = require('fs');

function parseLatLngFromGoogleMapsLink(link) {
  if (!link || typeof link !== 'string') return null;
  const reAt = /@(-?\d+\.\d+),(-?\d+\.\d+)/;
  const reQ = /[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/;
  const m1 = link.match(reAt);
  if (m1) return { lat: parseFloat(m1[1]), lng: parseFloat(m1[2]) };
  const m2 = link.match(reQ);
  if (m2) return { lat: parseFloat(m2[1]), lng: parseFloat(m2[2]) };
  return null;
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Please set MONGODB_URI environment variable');
    process.exit(1);
  }

  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to DB');

  const articlesColl = mongoose.connection.collection('articles');
  const cursor = articlesColl.find().batchSize(100);
  let updated = 0;
  while (await cursor.hasNext()) {
    const doc = await cursor.next();
    try {
      // Skip if already has a location
      if (doc.location && doc.location.lat && doc.location.lng) continue;

      // 1) look for infoData.googleMapsLink inside content blocks
      let coords = null;
      if (Array.isArray(doc.content)) {
        for (const block of doc.content) {
          if (block?.infoData?.googleMapsLink) {
            coords = parseLatLngFromGoogleMapsLink(block.infoData.googleMapsLink);
            if (coords) break;
          }
        }
      }

      // 2) hotelDetails / restaurantDetails
      if (!coords && doc.hotelDetails?.googleMapsLink) {
        coords = parseLatLngFromGoogleMapsLink(doc.hotelDetails.googleMapsLink);
      }
      if (!coords && doc.restaurantDetails?.googleMapsLink) {
        coords = parseLatLngFromGoogleMapsLink(doc.restaurantDetails.googleMapsLink);
      }

      if (coords) {
        await articlesColl.updateOne({ _id: doc._id }, { $set: { location: { lat: coords.lat, lng: coords.lng, label: doc.title } } });
        updated++;
        console.log(`Updated ${doc._id} -> ${coords.lat},${coords.lng}`);
      }
    } catch (err) {
      console.error('Error processing', doc._id, err);
    }
  }

  console.log(`Done. Updated ${updated} articles.`);
  await mongoose.disconnect();
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
