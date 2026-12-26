import type { CityId } from '@/types';
import { PRINTS, type Phase } from './prints';

export { PRINTS } from './prints';
export type { Phase, Piece, PrintedStop } from './prints';

/** Baskının kendi renkleri; sayfa gece yüzündeyken de değişmez. */
export const sheet = { cloth: '#EFE4CE', ink: '#2B1A10', ochre: '#E2A23F' } as const;

/** Güneşin yüksekliğine göre hangi baskı asılır. */
export function phaseAt(altitude: number): Phase {
  if (altitude > 7) return 'day';
  if (altitude > -3) return 'gold';
  return altitude > -9 ? 'dusk' : 'night';
}

/** Karanlık baskıda çizgi ve yazı krem olur. */
export const isDark = (phase: Phase) => phase === 'dusk' || phase === 'night';

export const stopOf = (cityId: CityId, placeId: string) => PRINTS[cityId].stops.find((s) => s.id === placeId);
