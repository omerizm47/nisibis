import type { Place } from '@/types';
import { foldForSearch } from './text.ts';

export interface PlaceSearch {
  query: string;
  /** Yerin seçili dildeki adı ve özeti; Türkçesiyle birlikte aranır. */
  wordsOf?: (place: Place) => string;
}

/** Aranan söze uyan yerler, verilen sırayla. */
export function matchPlaces(places: readonly Place[], { query, wordsOf }: PlaceSearch): Place[] {
  const q = foldForSearch(query.trim());
  return places.filter((p) => !q || foldForSearch([p.name, p.what, p.shortDescription, p.category, ...p.tags, wordsOf?.(p)].join(' ')).includes(q));
}
