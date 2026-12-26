import type { ComponentProps } from 'react';
import type { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useOnboarding } from '@/hooks';
import { gutter, makeStyles } from '@/theme';
import { hapticSelection } from '@/utils/haptics';
import { Txt } from './Txt';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const LABELS: Record<string, string> = { index: 'tabs.map', places: 'tabs.places', routes: 'tabs.routes', missions: 'tabs.missions' };

/**
 * Dört sözcük, dört soru: neredeyim, ne var, ne kadar vaktim var, ne yapayım? Bulunduğun sayfanın
 * üstünde kalın bir çizgi durur. Kalınlık yazıda değişmez; yoksa sayfa değişince sözcükler kayardı.
 */
export function TabBar({ state, navigation }: TabBarProps) {
  const { t } = useTranslation();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  // İlk açılışta tek soru vardır; cevaplanana kadar başka sayfa yoktur.
  if (useOnboarding().completed === false) return null;
  const tabs = state.routes.filter((r) => LABELS[r.name]);
  return (
    <View style={[s.bar, { paddingBottom: insets.bottom }]} accessibilityRole="tablist">
      {tabs.map((route, i) => {
        const active = route.key === state.routes[state.index].key;
        // Kenardakiler sayfanın payına hizalanır. Ortadakiler iki yana, kenardakiler tek yana büyür: aralar eşit kalır.
        const side = i === 0 ? 'flex-start' : i === tabs.length - 1 ? 'flex-end' : 'center';
        return (
          <Pressable
            key={route.key}
            onPress={() => {
              hapticSelection();
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!active && !event.defaultPrevented) navigation.navigate(route.name);
            }}
            accessibilityRole="tab"
            aria-selected={active}
            style={[s.tab, { flexGrow: side === 'center' ? 2 : 1, alignItems: side }]}
          >
            <View style={[s.word, active && s.on]}>
              <Txt v="uiStrong" c={active ? 'ink' : 'ink3'} numberOfLines={1} maxFontSizeMultiplier={1.25}>{t(LABELS[route.name])}</Txt>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  bar: { flexDirection: 'row', paddingHorizontal: gutter, backgroundColor: c.ground, borderTopWidth: 1.5, borderTopColor: c.ink },
  tab: { flexShrink: 1 },
  word: { height: 50, justifyContent: 'center', paddingBottom: 3, borderTopWidth: 4, borderTopColor: 'transparent' },
  on: { borderTopColor: c.ink },
}));
