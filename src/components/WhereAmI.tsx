import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCity, useContent, useHere, useLocation } from '@/hooks';
import { makeStyles } from '@/theme';
import { formatDistance, haversineDistance, type LatLng } from '@/utils/distance';
import { Button } from './Button';

/** Konum gelmezse bu kadar beklenir. */
const PATIENCE = 12_000;

/**
 * "Neredeyim?" Şehirdeyse harita oraya gider; değilse düğme soruyu kendi üstünde cevaplar:
 * konum kapalı, bulunamadı ya da şehir şu kadar uzakta.
 */
export function WhereAmI({ onFound }: { onFound: (at: LatLng) => void }) {
  const { t, i18n } = useTranslation();
  const s = useStyles();
  const { location, requestPermission } = useLocation();
  const { city, cityId } = useCity();
  const { cityName } = useContent();
  const here = useHere();
  const [answer, setAnswer] = useState<'seeking' | 'off' | 'lost' | 'away' | null>(null);

  const ask = async () => {
    if (location) {
      if (here) onFound(here);
      else setAnswer('away');
      return;
    }
    setAnswer((await requestPermission()) ? 'seeking' : 'off');
  };

  // İzin yeni verildiyse konum birazdan gelir ve kendiliğinden gösterilir.
  useEffect(() => {
    if (answer !== 'seeking' || !location) return;
    setAnswer(here ? null : 'away');
    if (here) onFound(here);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answer, location, here]);

  useEffect(() => {
    if (!answer) return;
    const seeking = answer === 'seeking';
    const timer = setTimeout(() => setAnswer(seeking ? 'lost' : null), seeking ? PATIENCE : 4000);
    return () => clearTimeout(timer);
  }, [answer]);

  const label = answer
    ? t(`map.where_${answer}`, { city: cityName(cityId), distance: location ? formatDistance(haversineDistance(location, city.region), i18n.language) : '' })
    : t('map.whereAmI');
  return <Button label={label} kind="quiet" onPress={() => void ask()} style={s.button} />;
}

const useStyles = makeStyles((c) => ({
  button: { minHeight: 46, paddingHorizontal: 14, paddingVertical: 8, flexShrink: 1, backgroundColor: c.ground },
}));
