import type { Place, VisitMoment } from '@/types';
import type { LightPhase } from './sun';

/**
 * Ev sahibinin aklı: şu an nereye gidilir, orası açık mı, neden şimdi. Bütün
 * kararlar mekan verisindeki `visit` alanına ve şehrin saatine dayanır.
 */
export interface Moment {
  phase: LightPhase;
  /** 0 pazar .. 6 cumartesi, şehir saatiyle. */
  weekday: number;
  /** Gece yarısından bu yana dakika, şehir saatiyle. */
  minutes: number;
  /** Gün batımına kalan dakika; gündüz değilse null. */
  toSunset: number | null;
  /** Mayıs ile eylül arası: öğlen gölge ve serinlik ancak o zaman bir sebeptir. */
  summer: boolean;
}

export type Opening =
  | { kind: 'story' | 'exterior' | 'closedToday' | 'closedNow' | 'quietToday' }
  | { kind: 'opensAt' | 'openUntil'; time: string };

const toMinutes = (clock: string) => {
  const [h, m] = clock.split(':').map(Number);
  return h * 60 + m;
};

/** Bilinen bir kısıt ya da saat varsa döndürür; bilinmiyorsa null (uydurulmaz). */
export function openingOf({ visit }: Pick<Place, 'visit'>, moment: Pick<Moment, 'weekday' | 'minutes'>): Opening | null {
  if (visit.storyOnly) return { kind: 'story' };
  if (visit.exteriorOnly) return { kind: 'exterior' };
  if (visit.closedDays?.includes(moment.weekday)) return { kind: 'closedToday' };
  if (visit.hours) {
    const last = visit.hours.lastEntry ?? visit.hours.close;
    if (moment.minutes < toMinutes(visit.hours.open)) return { kind: 'opensAt', time: visit.hours.open };
    if (moment.minutes >= toMinutes(last)) return { kind: 'closedNow' };
    return { kind: 'openUntil', time: last };
  }
  if (visit.quietDays?.includes(moment.weekday)) return { kind: 'quietToday' };
  return null;
}

export const isShut = (opening: Opening | null) => opening?.kind === 'closedToday' || opening?.kind === 'closedNow';

/** Yerin ne olduğundan önce söylenmesi gereken bir şey var. */
export const isWarning = (opening: Opening | null) => isShut(opening) || opening?.kind === 'story' || opening?.kind === 'exterior' || opening?.kind === 'quietToday';

function visitMoment({ phase, summer }: Moment): VisitMoment | null {
  if (phase === 'morning' || phase === 'golden') return phase;
  return phase === 'midday' && summer ? 'midday' : null;
}

const isDark = ({ phase }: Moment) => phase === 'night' || phase === 'dusk' || phase === 'dawn';

export type Reason =
  | { key: 'golden'; minutes: number }
  | { key: 'near'; meters: number }
  | { key: 'morning' | 'midday' | 'tomorrowMorning' | 'tomorrowEvening' };

/** "Neden şimdi?" sorusunun tek ve doğru cevabı; yoksa null. */
export function reasonFor(place: Pick<Place, 'visit'>, moment: Moment, meters: number | null): Reason | null {
  const best = place.visit.best ?? [];
  const now = visitMoment(moment);
  if (now && best.includes(now)) {
    return now === 'golden' ? { key: 'golden', minutes: moment.toSunset ?? 0 } : { key: now };
  }
  if (meters != null && meters < 400) return { key: 'near', meters };
  if (isDark(moment)) {
    if (best.includes('morning')) return { key: 'tomorrowMorning' };
    if (best.includes('golden')) return { key: 'tomorrowEvening' };
  }
  return null;
}

/** Gezilmemiş duraklardan şu ana en uygununu seçer. Hepsi gezildiyse null. */
export function suggestPlace(
  places: readonly Place[],
  visited: readonly string[],
  moment: Moment,
  metersTo: (place: Place) => number | null,
): Place | null {
  const now = visitMoment(moment);
  const score = (place: Place): number => {
    const { visit } = place;
    const meters = metersTo(place);
    const opening = openingOf(place, moment);
    let s = place.isFeatured ? 2 : 0;
    if (isShut(opening)) s -= 50;
    if (opening?.kind === 'opensAt') s -= 6;
    // Ustalar tezgâh başında değilse sabahın da öne çıkanlığın da anlamı kalmaz.
    if (opening?.kind === 'quietToday') s -= 12;
    if (opening?.kind === 'exterior') s -= 3;
    // Okunacak hikâye, gezilecek yer kalmayınca önerilir.
    if (opening?.kind === 'story') s -= 100;
    if (now && visit.best?.includes(now)) s += 6;
    if (isDark(moment) && visit.best?.includes('morning')) s += 3;
    // Gün batımına az kala şehir dışına yetişilmez.
    if (visit.byCar) s -= moment.phase === 'golden' ? 8 : 2;
    if (meters != null) s += meters < 400 ? 4 : meters < 1200 ? 2 : -Math.min(meters / 1000, 30) * 0.3;
    return s;
  };
  return places
    .filter((p) => !visited.includes(p.id))
    .reduce<Place | null>((best, p) => (best && score(best) >= score(p) ? best : p), null);
}
