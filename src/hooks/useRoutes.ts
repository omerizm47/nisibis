import { getActiveCity } from '@/data/activeCity';
import type { Place, TourRoute } from '@/types';
import { useCity } from './useCity';
import { getPlacesByIds } from './usePlaces';

export function useRoutes(): TourRoute[] {
  return useCity().city.routes;
}

export function getRouteById(id: string): TourRoute | undefined {
  return getActiveCity().routes.find((r) => r.id === id);
}

/** Rotanın duraklarını (mekanları) sırayla döndürür. */
export function getRoutePlaces(route: TourRoute): Place[] {
  return getPlacesByIds(route.poiIds);
}
