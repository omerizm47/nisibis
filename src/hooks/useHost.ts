import { useCallback, useMemo } from 'react';

import type { Place } from '@/types';
import { haversineDistance } from '@/utils/distance';
import type { Moment } from '@/utils/host';
import { getDisplayCoordinate } from '@/utils/map';
import { cityLight, cityMinutes, cityWeekday, isSummer, type CityLight } from '@/utils/sun';
import { useCity } from './useCity';
import { useLocation } from './useLocation';
import { useNow } from './useNow';

/** Bundan uzaktaki biri geziyi evden planlıyordur; ona mesafe söylemenin anlamı yoktur. */
const AWAY_METERS = 45_000;

/** Kullanıcının yeri; konum yoksa ya da şehirden çok uzaktaysa null. */
export function useHere() {
  const { location } = useLocation();
  const { city } = useCity();
  return location && haversineDistance(location, city.region) <= AWAY_METERS ? location : null;
}

/** Bir yere kuş uçuşu mesafe; kullanıcı şehirde değilse null. */
export function useMetersTo(): (place: Place) => number | null {
  const here = useHere();
  return useCallback(
    (place) => {
      const target = here && getDisplayCoordinate(place);
      return target ? haversineDistance(here, target) : null;
    },
    [here],
  );
}

/** Şehirdeki an: güneş nerede, haftanın hangi günü, saat kaç. */
export function useCityMoment(): { light: CityLight; moment: Moment } {
  const now = useNow();
  const { city } = useCity();
  return useMemo(() => {
    const light = cityLight(now, city.region);
    return {
      light,
      moment: {
        phase: light.phase,
        weekday: cityWeekday(now),
        minutes: cityMinutes(now),
        toSunset: light.next.kind === 'sunset' ? light.next.minutes : null,
        summer: isSummer(now),
      },
    };
  }, [now, city.region]);
}
