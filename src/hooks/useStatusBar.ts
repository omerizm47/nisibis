import { useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback } from 'react';

import { useTheme } from '@/theme';

/** Ekran öndeyken durum çubuğunun rengi. `behind`: çubuğun ardında ne var; sayfa zemini temaya uyar. */
export function useStatusBar(behind: 'ground' | 'dark' | 'light') {
  const { mode } = useTheme();
  const style = behind === 'dark' || (behind === 'ground' && mode === 'night') ? 'light' : 'dark';
  useFocusEffect(useCallback(() => setStatusBarStyle(style, true), [style]));
}
