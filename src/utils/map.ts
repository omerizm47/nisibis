import type { Place } from '@/types';
import type { LatLng } from './distance';

type CoordinateFields = Pick<
  Place,
  'latitude' | 'longitude' | 'approxLatitude' | 'approxLongitude'
>;

/**
 * Haritada gösterilecek koordinatı döndürür.
 * Önce doğrulanmış (latitude/longitude), yoksa yaklaşık değer kullanılır.
 * Hiçbiri yoksa null döner.
 */
export function getDisplayCoordinate(place: CoordinateFields): LatLng | null {
  if (place.latitude != null && place.longitude != null) {
    return { latitude: place.latitude, longitude: place.longitude };
  }
  if (place.approxLatitude != null && place.approxLongitude != null) {
    return { latitude: place.approxLatitude, longitude: place.approxLongitude };
  }
  return null;
}
