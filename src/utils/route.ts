import { ROUTE_PATHS } from '@/art/paths';
import type { Place, TourRoute } from '@/types';
import { openingOf, type Moment } from './host';

/**
 * "≈ 4-5 saat" metninden saat aralığı; dil ne olursa olsun yazılabilsin diye.
 * `count` çoğul biçimi seçmek içindir: aralıkta üst sınır belirler.
 */
export function routeHours(route: Pick<TourRoute, 'estimatedDuration'>): { from: number; count: number; range: string } {
  const [, from = '0', to] = route.estimatedDuration.match(/(\d+)(?:\s*-\s*(\d+))?/) ?? [];
  return { from: Number(from), count: Number(to ?? from), range: to ? `${from}–${to}` : from };
}

/** Durak durak, sokaklardan ölçülen yol, metre; ilk durağınki 0. */
export const legs = (route: Pick<TourRoute, 'id'>): number[] => [0, ...(ROUTE_PATHS[route.id]?.legs ?? [])];

/** Rotada bugün kapalı ya da sönük olan duraklar. */
export function troubledStops(stops: Place[], moment: Pick<Moment, 'weekday' | 'minutes'>) {
  return stops.flatMap((place) => {
    const kind = openingOf(place, moment)?.kind;
    return kind === 'closedToday' || kind === 'quietToday' ? [{ place, kind }] : [];
  });
}

export interface Point {
  x: number;
  y: number;
}

/** Noktalardan geçen yumuşak tel. */
export function wireThrough(points: Point[]): string {
  if (points.length < 2) return '';
  const f = (v: number) => v.toFixed(1);
  return points.slice(0, -1).reduce((d, p1, i) => {
    const p0 = points[i - 1] ?? p1;
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 7, y: p1.y + (p2.y - p0.y) / 7 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 7, y: p2.y - (p3.y - p1.y) / 7 };
    return `${d}C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${f(p2.x)} ${f(p2.y)}`;
  }, `M${f(points[0].x)} ${f(points[0].y)}`);
}
