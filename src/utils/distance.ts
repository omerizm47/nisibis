export interface LatLng {
  latitude: number;
  longitude: number;
}

const EARTH_RADIUS_M = 6371000;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** İki koordinat arasındaki kuş uçuşu mesafeyi metre cinsinden döndürür (Haversine). */
export function haversineDistance(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Mesafeyi dile göre yazar: "350 m", "1,2 km" (Türkçe), "1.2 km", "1.2 كم". */
export function formatDistance(meters: number, language = 'tr'): string {
  if (!Number.isFinite(meters)) return '';
  const arabic = language.startsWith('ar');
  if (meters < 995) {
    // GPS duyarlığı metreyi vermez; onluğa yuvarlamak daha dürüst.
    return `${Math.max(10, Math.round(meters / 10) * 10)}\u00a0${arabic ? 'م' : 'm'}`;
  }
  const km = (meters / 1000).toFixed(meters < 9950 ? 1 : 0);
  return `${language.startsWith('tr') ? km.replace('.', ',') : km}\u00a0${arabic ? 'كم' : 'km'}`;
}
