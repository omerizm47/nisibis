import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { getStoredWalk, setStoredWalk } from '@/storage/taskStorage';
import type { CityId, Place, TourRoute } from '@/types';
import { useCity } from './useCity';
import { useProgress } from './useProgress';
import { getRoutePlaces } from './useRoutes';

interface WalkContextValue {
  /** Yürünmekte olan rota; yoksa null. */
  route: TourRoute | null;
  stops: Place[];
  /** Rotada henüz gezilmemiş ilk durak; hepsi gezildiyse null. */
  next: Place | null;
  startWalk: (routeId: string) => void;
  endWalk: () => void;
}

const WalkContext = createContext<WalkContextValue | undefined>(undefined);

/**
 * Yürüyüş kipi. Turlar saatler sürdüğü ve uygulama bu sırada kapanabildiği için
 * yürünen rota şehir başına saklanır; dönüldüğünde kaldığı duraktan sürer.
 */
export function WalkProvider({ children }: { children: React.ReactNode }) {
  const { cityId, city } = useCity();
  const { isSeen } = useProgress();
  const [walk, setWalk] = useState<{ cityId: CityId; routeId: string | null } | null>(null);

  useEffect(() => {
    let active = true;
    void getStoredWalk(cityId).then((routeId) => {
      if (active) setWalk({ cityId, routeId });
    });
    return () => {
      active = false;
    };
  }, [cityId]);

  const change = useCallback(
    (routeId: string | null) => {
      setWalk({ cityId, routeId });
      void setStoredWalk(cityId, routeId);
    },
    [cityId],
  );

  const startWalk = useCallback((routeId: string) => change(routeId), [change]);
  const endWalk = useCallback(() => change(null), [change]);

  const routeId = walk?.cityId === cityId ? walk.routeId : null;
  const value = useMemo<WalkContextValue>(() => {
    const route = city.routes.find((r) => r.id === routeId) ?? null;
    const stops = route ? getRoutePlaces(route) : [];
    return { route, stops, next: stops.find((s) => !isSeen(s.id)) ?? null, startWalk, endWalk };
  }, [city.routes, routeId, isSeen, startWalk, endWalk]);

  return <WalkContext.Provider value={value}>{children}</WalkContext.Provider>;
}

export function useWalk(): WalkContextValue {
  const ctx = useContext(WalkContext);
  if (!ctx) {
    throw new Error('useWalk, WalkProvider içinde kullanılmalıdır.');
  }
  return ctx;
}
