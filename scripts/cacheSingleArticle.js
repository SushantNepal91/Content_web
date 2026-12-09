/**
 * Usage:
 * MONGODB_URI="..." node scripts/cacheSingleArticle.js <ARTICLE_ID>
 */
const mongoose = require('mongoose');
const fs = require('fs');

function loadEnv() {
  const p = './.env.local';
  if (!fs.existsSync(p)) return {};
  const s = fs.readFileSync(p, 'utf8');
  return s.split('\n').reduce((acc, line) => {
    const m = line.match(/^\s*([^=]+)=(.*)$/);
    if (m) acc[m[1].trim()] = m[2].trim();
    return acc;
  }, {});
}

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

async function getNominatim(lat, lon) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&addressdetails=1`;
  const res = await fetch(url, { headers: { 'User-Agent': 'NepaleseFoodCritic/1.0' } });
  if (!res.ok) throw new Error('Nominatim request failed');
  return res.json();
}

async function main() {
  const env = loadEnv();
  const uri = process.env.MONGODB_URI || env.MONGODB_URI;
  const articleId = process.argv[2];
  if (!uri) { console.error('MONGODB_URI missing'); process.exit(1); }
  if (!articleId) { console.error('articleId missing'); process.exit(1); }

  await mongoose.connect(uri);
  const articles = mongoose.connection.collection('articles');
  const doc = await articles.findOne({ _id: new mongoose.Types.ObjectId(articleId) });
  if (!doc) { console.error('Article not found', articleId); await mongoose.disconnect(); process.exit(1); }

  // Prefer googleMapsLink (content -> hotelDetails -> restaurantDetails)
  let lat, lng;
  if (Array.isArray(doc.content)) {
    for (const block of doc.content) {
      if (block?.infoData?.googleMapsLink) {
        const coords = parseLatLngFromGoogleMapsLink(block.infoData.googleMapsLink);
        if (coords) { lat = coords.lat; lng = coords.lng; break; }
      }
    }
  }
  if ((!lat || !lng) && doc.hotelDetails?.googleMapsLink) {
    const coords = parseLatLngFromGoogleMapsLink(doc.hotelDetails.googleMapsLink);
    if (coords) { lat = coords.lat; lng = coords.lng; }
  }
  if ((!lat || !lng) && doc.restaurantDetails?.googleMapsLink) {
    const coords = parseLatLngFromGoogleMapsLink(doc.restaurantDetails.googleMapsLink);
    if (coords) { lat = coords.lat; lng = coords.lng; }
  }
  // fallback
  if ((!lat || !lng) && doc.location?.lat && doc.location?.lng) {
    lat = doc.location.lat; lng = doc.location.lng;
  }

  if (!lat || !lng) {
    console.log('No coords found for', articleId);
    await articles.updateOne({ _id: doc._id }, { $unset: { placeDetails: '' } });
    await mongoose.disconnect();
    process.exit(0);
  }

  try {
    const data = await getNominatim(lat, lng);
    const details = {
      display_name: data.display_name,
      name: data.name || data.display_name?.split(',')[0] || null,
      address: data.address || null,
      boundingbox: data.boundingbox || null,
      osm_id: data.osm_id || null,
      osm_type: data.osm_type || null,
      lat: parseFloat(data.lat),
      lon: parseFloat(data.lon),
      raw: data,
    };
    await articles.updateOne({ _id: doc._id }, { $set: { placeDetails: details, 'location.lat': lat, 'location.lng': lng } });
    console.log('Cached placeDetails for', articleId);
  } catch (e) {
    console.error('Nominatim error for', articleId, e.message || e);
  }
  await mongoose.disconnect();
}

main().catch((e) => { console.error(e); process.exit(1); });
