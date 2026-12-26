import type { TourTask } from '@/types';

/**
 * Tek ilerleme kuralı: bir durakta görev yapıldıysa oraya gidilmiştir.
 * "Gezmedim" denirse o durağın görevleri de geri alınır. Şehrin verisinde artık
 * bulunmayan kimlikler depoda korunur ama sayıma girmez.
 */
export interface Progress {
  places: string[];
  tasks: string[];
}

type TaskRef = Pick<TourTask, 'id' | 'relatedPoiId'>;

const unique = (ids: string[]) => [...new Set(ids)];

/**
 * Depodaki kaydı kurala oturtur. Eski sürümde yalnızca görev işaretlemiş birinin
 * gezdiği duraklar da böylece işaretli gelir.
 */
export function restoreProgress(stored: Progress, tasks: readonly TaskRef[]): Progress {
  const visited = tasks.flatMap((t) => (t.relatedPoiId && stored.tasks.includes(t.id) ? [t.relatedPoiId] : []));
  return { places: unique([...stored.places, ...visited]), tasks: unique(stored.tasks) };
}

export function toggleSeen(progress: Progress, placeId: string, tasks: readonly TaskRef[]): Progress {
  if (!progress.places.includes(placeId)) return { ...progress, places: [...progress.places, placeId] };
  const undone = new Set(tasks.filter((t) => t.relatedPoiId === placeId).map((t) => t.id));
  return {
    places: progress.places.filter((id) => id !== placeId),
    tasks: progress.tasks.filter((id) => !undone.has(id)),
  };
}

export function toggleTask(progress: Progress, taskId: string, tasks: readonly TaskRef[]): Progress {
  if (progress.tasks.includes(taskId)) {
    return { ...progress, tasks: progress.tasks.filter((id) => id !== taskId) };
  }
  const placeId = tasks.find((t) => t.id === taskId)?.relatedPoiId;
  return {
    places: placeId ? unique([...progress.places, placeId]) : progress.places,
    tasks: [...progress.tasks, taskId],
  };
}
