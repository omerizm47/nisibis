// Telefonlardaki Hermes'te Intl.PluralRules yoktur; bu olmadan Arapça çoğullar ve İngilizce sıra sayıları yanlış yazılır.
import 'intl-pluralrules';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { STORAGE_KEYS, SUPPORTED_LANGUAGES, type AppLanguage } from '@/utils/constants';
import ar from './ar.json';
import en from './en.json';
import tr from './tr.json';

function isSupported(code: string | null | undefined): code is AppLanguage {
  return !!code && (SUPPORTED_LANGUAGES as readonly string[]).includes(code);
}

/** Telefonun dili destekleniyorsa o, değilse İngilizce: yabancı misafir Türkçe ile karşılanmasın. */
function deviceLanguage(): AppLanguage {
  const code = getLocales()[0]?.languageCode;
  if (isSupported(code)) return code;
  return code === 'ku' ? 'tr' : 'en';
}

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: {
      tr: { translation: tr },
      en: { translation: en },
      ar: { translation: ar },
    },
    lng: deviceLanguage(),
    fallbackLng: 'tr',
    interpolation: { escapeValue: false },
    returnNull: false,
  });
}

/** Kayıtlı dil tercihini yükler. */
export async function loadStoredLanguage(): Promise<void> {
  try {
    const [saved, onboarded] = await Promise.all([
      AsyncStorage.getItem(STORAGE_KEYS.language),
      AsyncStorage.getItem(STORAGE_KEYS.onboardingComplete),
    ]);
    // Önceki sürüm dili hiç sormadan Türkçe açılırdı. Uygulamayı öyle kullanmış birinin
    // dili güncellemeyle birlikte kendiliğinden değişmesin.
    const next = isSupported(saved) ? saved : onboarded === 'true' ? 'tr' : null;
    if (next && next !== i18n.language) await i18n.changeLanguage(next);
  } catch {
    // Sessizce yoksay.
  }
}

/** Dili değiştirir ve tercihi cihazda saklar. */
export async function setAppLanguage(language: AppLanguage): Promise<void> {
  await i18n.changeLanguage(language);
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.language, language);
  } catch {
    // Sessizce yoksay.
  }
}

export default i18n;
