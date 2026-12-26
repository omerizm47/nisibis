import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { decorative } from '@/utils/a11y';
import { hapticSelection } from '@/utils/haptics';
import { Txt } from './Txt';

/** Türkiye yollarında tarihî yerleri gösteren levha: kahverengi zemin, beyaz yazı ve kenar çizgisi. */
const BROWN = '#6A3A1F';
const WHITE = '#FFF9EC';

/** Ok yol levhalarındaki gibi yazının önünde durur ve "düz git" der. */
export function RoadSign({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => {
        hapticSelection();
        onPress();
      }}
      accessibilityRole="button"
      hitSlop={6}
      style={({ pressed }) => [styles.sign, pressed && styles.pressed]}
    >
      <View style={styles.edge}>
        <Svg width={17} height={21} viewBox="0 0 17 21" {...decorative}>
          <Path d="M8.5 20V3M1.8 9.6L8.5 2.6L15.2 9.6" stroke={WHITE} strokeWidth={2.7} fill="none" />
        </Svg>
        <Txt v="uiStrong" c={WHITE} maxFontSizeMultiplier={1.3}>{label}</Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sign: { backgroundColor: BROWN, borderRadius: 5, padding: 2.5 },
  pressed: { opacity: 0.75 },
  edge: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 41, paddingHorizontal: 12, borderWidth: 1.5, borderColor: WHITE, borderRadius: 3 },
});
