import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SystemUI from 'expo-system-ui';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState, StyleSheet } from 'react-native';

import { STORAGE_KEYS } from '@/utils/constants';
import { sunPosition } from '@/utils/sun';
import { palettes, type Mode, type Palette } from './palette';
import { typeScale, type TypeScale } from './typography';

/** Uygulama taşın gündüzüyle açılır. 'city' seçilirse sayfalar da şehirle birlikte kararır. */
export type ThemePreference = 'city' | Mode;

export interface Theme {
  mode: Mode;
  c: Palette;
  type: TypeScale;
}

interface ThemeContextValue extends Theme {
  preference: ThemePreference;
  setPreference: (next: ThemePreference) => void;
  /** Şehrin ışığını yeniden okur. Metin okunurken ekran kendiliğinden değişmesin diye elle çağrılır. */
  refresh: () => void;
}

const MARDIN = { latitude: 37.3133, longitude: 40.739 };

/** Sivil alacakaranlığın ortasında gece yüzüne geçilir. */
const cityMode = (): Mode => (sunPosition(Date.now(), MARDIN).altitude > -4 ? 'day' : 'night');

const ThemeContext = createContext<ThemeContextValue | null>(null);

const isPreference = (v: string | null): v is ThemePreference => v === 'city' || v === 'day' || v === 'night';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const [preference, setStored] = useState<ThemePreference>('day');
  const [city, setCity] = useState<Mode>(cityMode);

  const refresh = useCallback(() => setCity(cityMode()), []);

  useEffect(() => {
    void AsyncStorage.getItem(STORAGE_KEYS.theme)
      .then((v) => {
        if (isPreference(v)) setStored(v);
      })
      .catch(() => undefined);
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  const setPreference = useCallback((next: ThemePreference) => {
    setStored(next);
    void AsyncStorage.setItem(STORAGE_KEYS.theme, next).catch(() => undefined);
  }, []);

  const mode = preference === 'city' ? city : preference;

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(palettes[mode].ground).catch(() => undefined);
  }, [mode]);

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, c: palettes[mode], type: typeScale(i18n.language), preference, setPreference, refresh }),
    [mode, i18n.language, preference, setPreference, refresh],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme, ThemeProvider içinde kullanılmalıdır.');
  return ctx;
}

/** Temaya bağlı StyleSheet. Her yüz için bir kez kurulur, sonra bellekten okunur. */
export function makeStyles<T extends StyleSheet.NamedStyles<T>>(
  factory: (c: Palette, mode: Mode) => T & StyleSheet.NamedStyles<T>,
): () => T {
  const cache: Partial<Record<Mode, T>> = {};
  return function useStyles() {
    const { mode, c } = useTheme();
    return (cache[mode] ??= StyleSheet.create(factory(c, mode)));
  };
}
