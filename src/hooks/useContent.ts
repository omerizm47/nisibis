import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { CITIES } from '@/data/cities';
import ar from '@/i18n/content.ar.json';
import en from '@/i18n/content.en.json';
import type { CityId, Place, TourRoute, TourTask } from '@/types';

interface Content {
  cities: Record<CityId, string>;
  places: Record<string, { name: string; what: string; short: string; warnings?: string[]; viewLabel?: string; story?: string[] }>;
  routes: Record<string, { title: string; description: string }>;
  tasks: Record<string, { title: string; description: string }>;
}

/** Haritadaki adların basıldığı diller. */
export type PrintedLanguage = 'tr' | 'en' | 'ar';

const CONTENT: Record<Exclude<PrintedLanguage, 'tr'>, Content> = { en, ar };

/**
 * Yerlerin, rotaların ve görevlerin seçili dildeki adı ve özeti. Uzun metinler yalnızca
 * Türkçedir; başka dilde yer sayfası onları tek bir bölümde toplar.
 */
export function useContent() {
  const { language } = useTranslation().i18n;
  const lang: PrintedLanguage = language.startsWith('ar') ? 'ar' : language.startsWith('en') ? 'en' : 'tr';
  return useMemo(() => {
    const own = lang === 'tr' ? null : CONTENT[lang];
    return {
      lang,
      turkish: !own,
      cityName: (id: CityId) => own?.cities[id] ?? CITIES[id].name,
      nameOf: (p: Place) => own?.places[p.id]?.name ?? p.name,
      /** Ne olduğu, birkaç sözcükle. */
      whatOf: (p: Place) => own?.places[p.id]?.what ?? p.what,
      shortOf: (p: Place) => own?.places[p.id]?.short ?? p.shortDescription,
      /** Girilemeyen yerin uyarısı: güvenlik bilgisi olduğu için her dilde yazılıdır. */
      warningsOf: (p: Place) => (p.visit.exteriorOnly ? own?.places[p.id]?.warnings ?? p.safetyNotes.slice(0, p.visit.storyOnly ? undefined : 2) : []),
      /** Girilemeyen yerde yol tarifi düğmesinin yazısı: göründüğü yere götürür. */
      viewOf: (p: Place) => (p.visit.viewFrom ? own?.places[p.id]?.viewLabel ?? p.visit.viewLabel : undefined),
      /** Yalnızca okunan yerin hikâyesi her dilde yazılıdır; ötekilerin uzun metni Türkçedir. */
      storyOf: (p: Place) => own?.places[p.id]?.story ?? [p.longDescription, p.history].flatMap((x) => x.split('\n\n')).filter(Boolean),
      titleOf: (r: TourRoute) => own?.routes[r.id]?.title ?? r.title,
      aboutOf: (r: TourRoute) => own?.routes[r.id]?.description ?? r.description,
      taskOf: (t: TourTask) => own?.tasks[t.id] ?? { title: t.title, description: t.description },
      /** Aramada, Türkçesinin yanında bakılan sözler. */
      wordsOf: (p: Place) => (own?.places[p.id] ? `${own.places[p.id].name} ${own.places[p.id].what} ${own.places[p.id].short}` : ''),
    };
  }, [lang]);
}
