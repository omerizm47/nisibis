import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import { cityOf } from '@/data/cities';
import { useCity } from './useCity';

/**
 * Bağlantı öteki şehrin bir durağına ya da rotasına götürüyorsa o şehre geçer. Geçiş
 * sürerken true döner; sayfa o karede "bulunamadı" göstermesin diye.
 */
export function useOwnCity(kind: 'places' | 'routes', id: string | undefined): boolean {
  const { cityId, setCity } = useCity();
  const owner = id ? cityOf(kind, id) : undefined;
  const elsewhere = owner !== undefined && owner !== cityId;

  // Yalnızca öndeki sayfa şehri değiştirir; altta kalan bir sayfa kullanıcının seçimini geri almasın.
  useFocusEffect(
    useCallback(() => {
      if (elsewhere) setCity(owner);
    }, [elsewhere, owner, setCity]),
  );

  return elsewhere;
}
