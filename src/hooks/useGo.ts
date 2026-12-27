import { useCallback } from 'react';

import type { Place } from '@/types';
import { openDirections } from '@/utils/links';
import { getDisplayCoordinate } from '@/utils/map';
import { useMetersTo } from './useHost';
import { getPlaceById } from './usePlaces';

/** Bundan uzağa yürüyüş tarifi verilmez. */
const WALKABLE = 3500;

/**
 * Durağa götürür. İçine girilemeyen yer için hedef onun kapısı değil, en iyi
 * göründüğü duraktır; Mardin Kalesi askerî bölge olduğu için bu bir güvenlik kuralıdır.
 */
export function useGo(): (place: Place) => void {
  const metersTo = useMetersTo();
  return useCallback(
    (place) => {
      if (place.visit.storyOnly) return;
      const target = (place.visit.viewFrom && getPlaceById(place.visit.viewFrom)) || place;
      const coord = getDisplayCoordinate(target);
      if (!coord) return;
      const driving = target.visit.byCar || (metersTo(target) ?? 0) > WALKABLE;
      void openDirections(coord, driving ? 'driving' : 'walking');
    },
    [metersTo],
  );
}
