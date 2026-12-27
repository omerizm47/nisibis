import type { ImageSourcePropType } from 'react-native';
import type { Place } from '@/types';
import { CITIES, CITY_IDS } from './cities';

export interface PlaceImageEntry {
  source: ImageSourcePropType;
  credit: string;
  license: string;
  sourceUrl: string;
  /** Fotoğraf değil, bu uygulama için yapılmış çizim. */
  drawn?: boolean;
}

/** Arama öteki şehrin durağını da gösterdiği için yalnızca seçili şehre bakılmaz; kimlikler benzersizdir. */
const bundledOf = (id: string) => CITY_IDS.map((city) => CITIES[city].images[id]).find(Boolean) ?? [];

/**
 * Bir mekanın paketlenmiş görselleri, künyeleriyle ve sırayla.
 * İlk eleman ana görseldir; kalanlar `place.gallery` kayıtlarıyla eşleşir.
 */
export function getPlaceImages(place: Place): PlaceImageEntry[] {
  const meta = [
    { credit: place.imageCredit, license: place.imageLicense, sourceUrl: place.imageSourceUrl, drawn: place.drawn },
    ...(place.gallery ?? []),
  ];
  return bundledOf(place.id).map((source, i) => ({ source, ...(meta[i] ?? meta[0]) }));
}

/** Kart ve liste görünümleri için tek görsel: paketlenmiş ilki, yoksa uzak URL. */
export function getPlaceImageSource(place: { id: string; image?: string }): ImageSourcePropType {
  return bundledOf(place.id)[0] ?? { uri: place.image ?? '' };
}
