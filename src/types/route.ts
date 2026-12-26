/** Rota zorluk seviyesi. */
export type RouteDifficulty = 'kolay' | 'orta' | 'zor';

/** Rotanın en uygun saati; metinleri `src/i18n` içinde `routes.when_*`. */
export type RouteTime = 'sabah' | 'erken' | 'zanaat' | 'gunboyu' | 'sabah_aksam';

/**
 * Hazır keşif rotası. `poiIds`, `src/data/places.json` içindeki mekan id'lerine
 * referans verir. `safetyNotes` nazik ziyaret notları içindir.
 */
export interface TourRoute {
  id: string;
  title: string;
  description: string;
  estimatedDuration: string;
  poiIds: string[];
  difficulty: RouteDifficulty;
  recommendedTime: RouteTime;
  highlights: string[];
  safetyNotes: string[];
}
