import { getActiveCity } from '@/data/activeCity';
import type { Place } from '@/types';
import { haversineDistance } from '@/utils/distance';
import { getDisplayCoordinate } from '@/utils/map';

export function getPlaceById(id: string): Place | undefined {
  return getActiveCity().places.find((p) => p.id === id);
}

/** id listesini, verilen sırayı koruyarak Place dizisine çevirir. */
export function getPlacesByIds(ids: string[]): Place[] {
  return ids.map(getPlaceById).filter((p): p is Place => p != null);
}

export interface NearbyPlace {
  place: Place;
  meters: number;
}

/** Verilen mekana yürüme mesafesindeki (varsayılan 600 m) diğer mekanları döndürür. Gidilmeyen yerden uzaklık ölçülmez. */
export function getNearbyPlaces(placeId: string, maxMeters = 600, limit = 3): NearbyPlace[] {
  const { places } = getActiveCity();
  const origin = places.find((p) => p.id === placeId);
  const originCoord = origin ? getDisplayCoordinate(origin) : null;
  if (!origin || !originCoord || origin.visit.storyOnly) return [];
  return places
    .filter((p) => p.id !== placeId && !p.visit.storyOnly)
    .map((p) => {
      const coord = getDisplayCoordinate(p);
      return coord ? { place: p, meters: haversineDistance(originCoord, coord) } : null;
    })
    .filter((x): x is NearbyPlace => x !== null && x.meters <= maxMeters)
    .sort((a, b) => a.meters - b.meters)
    .slice(0, limit);
}
