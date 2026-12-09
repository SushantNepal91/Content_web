const fs = require('fs');
const mongoose = require('mongoose');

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

async function getNominatim(lat, lon) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&addressdetails=1`;
  const res = await fetch(url, { headers: { 'User-Agent': 'NepaleseFoodCritic/1.0' } });
  if (!res.ok) throw new Error('Nominatim request failed');
  return res.json();
}

async function main() {
  const env = loadEnv();
  const uri = process.env.MONGODB_URI || env.MONGODB_URI;
  if (!uri) { console.error('MONGODB_URI not found'); process.exit(1); }
  await mongoose.connect(uri);
  console.log('Connected to DB');

  const articles = mongoose.connection.collection('articles');
  const cursor = articles.find({ 'location.lat': { $exists: true }, placeDetails: { $exists: false } });
  let updated = 0;
  while (await cursor.hasNext()) {
    const doc = await cursor.next();
    try {
      const { lat, lng } = doc.location;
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
      await articles.updateOne({ _id: doc._id }, { $set: { placeDetails: details } });
      updated++;
      console.log('Cached placeDetails for', doc._id.toString());
      // be polite to nominatim
      await new Promise((r) => setTimeout(r, 1100));
    } catch (e) {
      console.error('Error for', doc._id, e.message || e);
    }
  }

  console.log('Done. updated', updated);
  await mongoose.disconnect();
}

main().catch((e) => { console.error(e); process.exit(1); });
