import { Alegreya_400Regular } from '@expo-google-fonts/alegreya/400Regular';
import { Alegreya_700Bold } from '@expo-google-fonts/alegreya/700Bold';
import { Alegreya_800ExtraBold } from '@expo-google-fonts/alegreya/800ExtraBold';
import { AlegreyaSans_500Medium } from '@expo-google-fonts/alegreya-sans/500Medium';
import { AlegreyaSans_700Bold } from '@expo-google-fonts/alegreya-sans/700Bold';
import { Amiri_400Regular } from '@expo-google-fonts/amiri/400Regular';
import { Amiri_700Bold } from '@expo-google-fonts/amiri/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState, type ReactNode } from 'react';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { Platform, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ErrorBoundary, Opening } from '@/components';
import {
  CityProvider, LocationProvider, OnboardingProvider, ProgressProvider, useFrame, WalkProvider,
} from '@/hooks';
import i18n, { loadStoredLanguage } from '@/i18n';
import { ThemeProvider, useTheme } from '@/theme';
import { isRtl } from '@/utils/rtl';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Alegreya_400Regular,
    Alegreya_700Bold,
    Alegreya_800ExtraBold,
    AlegreyaSans_500Medium,
    AlegreyaSans_700Bold,
    Amiri_400Regular,
    Amiri_700Bold,
  });
  const [languageReady, setLanguageReady] = useState(false);

  useEffect(() => {
    void loadStoredLanguage().finally(() => setLanguageReady(true));
  }, []);

  const ready = fontsLoaded && languageReady;
  useEffect(() => {
    if (!ready) return;
    // Bunu Opening kendi resmi hazır olunca yapar; sayfa açılamayıp hata ekranı gelirse burada yapılır.
    const timer = setTimeout(() => void SplashScreen.hideAsync(), 800);
    return () => clearTimeout(timer);
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={styles.fill}>
    <SafeAreaProvider>
      <ErrorBoundary>
        <I18nextProvider i18n={i18n}>
          <ThemeProvider>
            <OnboardingProvider>
              <CityProvider>
                <LocationProvider>
                  <ProgressProvider>
                    <WalkProvider>
                      <Frame>
                        <Screens />
                        <Opening />
                      </Frame>
                    </WalkProvider>
                  </ProgressProvider>
                </LocationProvider>
              </CityProvider>
            </OnboardingProvider>
          </ThemeProvider>
        </I18nextProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function Screens() {
  const { c } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.ground }, animation: 'slide_from_right' }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="place/[id]" />
      <Stack.Screen name="route/[id]" />
      <Stack.Screen name="story" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="privacy" options={{ presentation: 'modal' }} />
    </Stack>
  );
}

/** Web önizlemesi için telefon çerçevesi ve belge dili; telefonda yalnızca zemin. */
function Frame({ children }: { children: ReactNode }) {
  const { c } = useTheme();
  const { width } = useFrame();
  const { language } = useTranslation().i18n;
  const direction = isRtl(language) ? 'rtl' : 'ltr';

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.body.style.backgroundColor = c.sunken;
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
  }, [c.sunken, direction, language]);

  if (Platform.OS !== 'web') {
    return <View style={[styles.fill, { backgroundColor: c.ground, direction }]}>{children}</View>;
  }
  return (
    <View style={[styles.fill, styles.webRoot, { backgroundColor: c.sunken }]}>
      <View {...{ dir: direction }} style={[styles.fill, styles.webFrame, { width, backgroundColor: c.ground }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  webRoot: { alignItems: 'center' },
  webFrame: { overflow: 'hidden' },
});
