import { getActiveCity } from '@/data/activeCity';
import type { TourTask } from '@/types';
import { useCity } from './useCity';

export function useTasks(): TourTask[] {
  return useCity().city.tasks;
}

/** Bir yere bağlı görevler. */
export function getTasksForPlace(placeId: string): TourTask[] {
  return getActiveCity().tasks.filter((t) => t.relatedPoiId === placeId);
}
