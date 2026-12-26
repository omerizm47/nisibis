import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import {
  clearProgress,
  getCompletedPlaceIds,
  getCompletedTaskIds,
  setCompletedPlaceIds,
  setCompletedTaskIds,
} from '@/storage/taskStorage';
import type { CityId } from '@/types';
import { restoreProgress, toggleSeen, toggleTask, type Progress } from '@/utils/progress';
import { useCity } from './useCity';

export interface ProgressContextValue {
  loaded: boolean;
  /** Gezilen duraklar, şehrin sırasıyla. */
  seen: string[];
  isSeen: (placeId: string) => boolean;
  isTaskDone: (taskId: string) => boolean;
  /** Kayıt henüz yüklenmediyse hiçbir şey yapmaz ve false döner. */
  toggleSeen: (placeId: string) => boolean;
  toggleTask: (taskId: string) => boolean;
  reset: () => void;
  stopCount: number;
  doneTaskCount: number;
  allSeen: boolean;
}

const ProgressContext = createContext<ProgressContextValue | undefined>(undefined);

const EMPTY: Progress = { places: [], tasks: [] };

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const { cityId, city } = useCity();
  const [progress, setProgress] = useState<Progress>(EMPTY);
  const [loadedCityId, setLoadedCityId] = useState<CityId | null>(null);

  // Render sırasında hesaplanır: efekt içinde bayrak indirmek, aynı commit'teki
  // diğer efektler için geç kalır ve şehir değişiminde bir kare bayat veri görünür.
  const loaded = loadedCityId === cityId;
  const current = loaded ? progress : EMPTY;

  useEffect(() => {
    let active = true;
    void (async () => {
      const [tasks, places] = await Promise.all([getCompletedTaskIds(cityId), getCompletedPlaceIds(cityId)]);
      if (active) {
        setProgress(restoreProgress({ places, tasks }, city.tasks));
        setLoadedCityId(cityId);
      }
    })();
    return () => {
      active = false;
    };
  }, [cityId, city.tasks]);

  const apply = useCallback(
    (next: Progress) => {
      if (!loaded) return false;
      setProgress(next);
      void setCompletedPlaceIds(cityId, next.places);
      void setCompletedTaskIds(cityId, next.tasks);
      return true;
    },
    [cityId, loaded],
  );

  const reset = useCallback(() => {
    setProgress(EMPTY);
    void clearProgress(cityId);
  }, [cityId]);

  const value = useMemo<ProgressContextValue>(() => {
    // Sayım şehrin verisinden türetilir: depoda kalan eski ya da yinelenen kimlikler sayılmaz.
    const seen = city.places.filter((p) => current.places.includes(p.id)).map((p) => p.id);
    return {
      loaded,
      seen,
      isSeen: (id) => seen.includes(id),
      isTaskDone: (id) => current.tasks.includes(id),
      toggleSeen: (id) => apply(toggleSeen(current, id, city.tasks)),
      toggleTask: (id) => apply(toggleTask(current, id, city.tasks)),
      reset,
      stopCount: city.places.length,
      doneTaskCount: city.tasks.filter((t) => current.tasks.includes(t.id)).length,
      allSeen: loaded && city.places.length > 0 && seen.length === city.places.length,
    };
  }, [loaded, current, city, apply, reset]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress, ProgressProvider içinde kullanılmalıdır.');
  }
  return ctx;
}
