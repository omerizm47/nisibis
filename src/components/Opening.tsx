import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palettes } from '@/theme';
import { decorative } from '@/utils/a11y';
import { PartnerCredit } from './PartnerCredit';
import { Txt } from './Txt';

/** Telefonun kendi açılış ekranıyla aynı resim, aynı boy, aynı zemin (app.json, expo-splash-screen); aradaki geçiş görülmez. */
const LOGO = require('../../assets/splash.png');
const LOGO_WIDTH = 220;
const GROUND = '#ECE0CD';

/** Her adım en çok ne kadar sürer, ms. Süre dolunca sıradakine geçilir; açılış hiçbir durumda takılı kalmaz. */
const STEPS = {
  loading: { ms: 500, next: 'shown' },
  shown: { ms: 1100, next: 'leaving' },
  leaving: { ms: 320, next: 'gone' },
} as const;

/** Açılış: logo yerinde durur, altına uygulamanın adı ve destekleyen dernek yazılır, sonra harita açılır. Dokunan beklemez. */
export function Opening() {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<keyof typeof STEPS | 'gone'>('loading');
  const cover = useSharedValue(1);
  const credit = useSharedValue(0);

  useEffect(() => {
    if (step === 'gone') return;
    if (step === 'shown') {
      void SplashScreen.hideAsync();
      credit.value = withTiming(1, { duration: 260 });
    }
    if (step === 'leaving') cover.value = withTiming(0, { duration: STEPS.leaving.ms });
    const timer = setTimeout(() => setStep(STEPS[step].next), STEPS[step].ms);
    return () => clearTimeout(timer);
  }, [step, cover, credit]);

  const covering = useAnimatedStyle(() => ({ opacity: cover.value }));
  const crediting = useAnimatedStyle(() => ({ opacity: credit.value }));

  if (step === 'gone') return null;
  return (
    <Animated.View {...decorative} style={[StyleSheet.absoluteFill, styles.cover, { pointerEvents: step === 'leaving' ? 'none' : 'auto' }, covering]}>
      <Pressable accessible={false} onPress={() => setStep('leaving')} style={styles.center}>
        <View>
          <Image source={LOGO} fadeDuration={0} onLoad={() => setStep((now) => (now === 'loading' ? 'shown' : now))} style={styles.logo} />
          <Animated.View style={[styles.name, crediting]}>
            <Txt v="display" c={palettes.day.ink} maxFontSizeMultiplier={1.2}>Nisibis</Txt>
          </Animated.View>
        </View>
        <Animated.View style={[styles.foot, { bottom: insets.bottom + 36 }, crediting]}>
          <PartnerCredit at="opening" />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cover: { backgroundColor: GROUND },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { width: LOGO_WIDTH, height: LOGO_WIDTH },
  /** Resmin boş payının üstünde, kemerin hemen altında. */
  name: { position: 'absolute', left: 0, right: 0, top: LOGO_WIDTH * 0.77, alignItems: 'center' },
  foot: { position: 'absolute' },
});
