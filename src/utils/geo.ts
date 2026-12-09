export function parseLatLngFromGoogleMapsLink(link: string | undefined | null) {
  if (!link || typeof link !== 'string') return null;
  // common patterns: @lat,lng or ?q=lat,lng or /place/.../@lat,lng
  const reAt = /@(-?\d+\.\d+),(-?\d+\.\d+)/;
  const reQ = /[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/;
  const m1 = link.match(reAt);
  if (m1) return { lat: parseFloat(m1[1]), lng: parseFloat(m1[2]) };
  const m2 = link.match(reQ);
  if (m2) return { lat: parseFloat(m2[1]), lng: parseFloat(m2[2]) };
  return null;
}

export function coordsToString(c: { lat: number; lng: number } | null) {
  if (!c) return '';
  return `${c.lat},${c.lng}`;
}
