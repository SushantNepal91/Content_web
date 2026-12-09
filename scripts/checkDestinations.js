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

async function main() {
  const env = loadEnv();
  const uri = process.env.MONGODB_URI || env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not found in env or .env.local');
    process.exit(1);
  }

  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to DB');

  const articlesColl = mongoose.connection.collection('articles');
  const filter = {
    status: 'published',
    $or: [ { 'location.lat': { $exists: true } }, { placeDetails: { $exists: true } } ],
  };
  const count = await articlesColl.countDocuments(filter);
  console.log('Published articles with coords or placeDetails:', count);

  const cursor = articlesColl.find(filter).project({ title: 1, slug: 1, location: 1, placeDetails: 1 }).limit(50);
  const list = await cursor.toArray();
  for (const a of list) {
    console.log('---');
    console.log('title:', a.title);
    console.log('slug:', a.slug);
    console.log('location:', a.location);
    console.log('placeDetails.display_name:', a.placeDetails && a.placeDetails.display_name);
  }

  await mongoose.disconnect();
}

main().catch((e) => { console.error(e); process.exit(1); });
