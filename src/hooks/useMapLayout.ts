import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { PINS } from '@/art/pins';
import type { MapSpot } from '@/components/PictureMap';
import { CITIES, CITY_IDS } from '@/data/cities';
import type { CityId, Place } from '@/types';
import type { Camera, Inset, Size } from '@/utils/camera';
import { getDisplayCoordinate } from '@/utils/map';
import { frameSpots, STANDS, TOWNS, type Spot } from '@/utils/spots';
import { toWorld } from '@/utils/world';
import { useContent } from './useContent';

type Bare = Omit<Spot, 'z0' | 'name'> & { city: CityId; place?: Place };

/** Haritanın hesabına resmin yalnızca ölçüleri girer. */
const measuresOf = (id: string) => {
  const { picture, shift, near, far } = PINS[id];
  return { picture, shift, near, far };
};

/** İki şehrin bütün yerleri ve şehirlerin kendisi. */
const ALL: Bare[] = CITY_IDS.flatMap((city) => [
  { id: city, city, kind: 'town' as const, ...toWorld(TOWNS[city]), pin: measuresOf(city) },
  ...CITIES[city].places.flatMap((place): Bare[] => {
    const at = STANDS[place.id] ?? getDisplayCoordinate(place);
    return at && PINS[place.id] ? [{ id: place.id, city, place, kind: place.visit.byCar ? 'road' : 'city', ...toWorld(at), pin: measuresOf(place.id) }] : [];
  }),
]);

export interface MapLayout {
  spots: MapSpot[];
  /** Şehirlerin kendisi. */
  towns: MapSpot[];
  /** Şehrin bütünü. */
  home: Record<CityId, Camera>;
  /** İki şehir ve çevredeki yerler. */
  region: Camera;
}

/** Ekranın boyuna göre haritanın düzeni: bütün resimler, adları birbirine binmeden sığar. */
export function useMapLayout(size: Size | null, inset: Inset, regionInset: Inset, isSeen: (id: string) => boolean, townsOnly: boolean): MapLayout | null {
  const { t } = useTranslation();
  const { lang, cityName, nameOf } = useContent();
  const named = useMemo(() => ALL.map((s) => ({ ...s, name: [PINS[s.id].names[lang].words, PINS[s.id].names[lang].bottom] as const })), [lang]);

  const frames = useMemo(() => {
    if (!size) return null;
    const home = Object.fromEntries(
      CITY_IDS.map((city) => [city, frameSpots(named.filter((s) => s.city === city && s.kind === 'city'), size, inset)]),
    ) as Record<CityId, Camera>;
    return { home, region: frameSpots(named.filter((s) => (townsOnly ? s.kind === 'town' : s.kind !== 'city')), size, regionInset, { margin: townsOnly ? 22 : 6 }) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [named, size, inset.top, inset.bottom, regionInset.top, regionInset.bottom, townsOnly]);

  return useMemo(() => {
    if (!frames) return null;
    const spots = named.map(({ place, ...s }) => {
      const seen = !!place && isSeen(s.id);
      const name = place ? nameOf(place) : cityName(s.city);
      return { ...s, z0: frames.home[s.city].z, seen, label: seen ? t('map.seenPlace', { place: name }) : name };
    });
    return { ...frames, spots, towns: spots.filter((s) => s.kind === 'town') };
  }, [frames, named, isSeen, t, nameOf, cityName]);
}
