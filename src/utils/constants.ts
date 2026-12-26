/** Uygulama genelinde paylaşılan sabitler. */

/** Şehirden bağımsız AsyncStorage anahtarları. */
export const STORAGE_KEYS = {
  onboardingComplete: 'nisibis:onboarding_complete',
  language: 'nisibis:language',
  city: 'nisibis:city',
  theme: 'nisibis:theme',
} as const;

/** İlerleme anahtarları şehir başınadır; her şehrin turu ayrı yüzde ile ilerler. */
export function progressKeys(cityId: string) {
  return {
    completedTasks: `nisibis:completed_tasks:${cityId}`,
    completedPlaces: `nisibis:completed_places:${cityId}`,
    /** Yürünmekte olan rotanın kimliği. */
    walk: `nisibis:walk:${cityId}`,
  } as const;
}

/** Tek şehirli sürümden kalan anahtarlar. Bir kez Nusaybin'e taşınıp silinirler. */
export const LEGACY_PROGRESS_KEYS = {
  completedTasks: 'nisibis:completed_tasks',
  completedPlaces: 'nisibis:completed_places',
} as const;

/** Paftaların verisi OpenStreetMap'tendir (ODbL); atıf haritanın üstünde durmak zorundadır. */
export const MAP_ATTRIBUTION = '© OpenStreetMap contributors';

export const SUPPORTED_LANGUAGES = ['tr', 'en', 'ar'] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];
