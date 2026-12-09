export async function getPlaceDetailsByCoords(lat: number, lng: number) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&addressdetails=1`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'NepaleseFoodCritic/1.0 (+https://example.com)'
    }
  });
  if (!res.ok) throw new Error('Nominatim lookup failed');
  const data = await res.json();
  // Normalize fields we care about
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
  return details;
}
