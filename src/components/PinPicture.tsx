import { Image, View } from 'react-native';

import { PINS } from '@/art/pins';
import { useTheme } from '@/theme';
import { decorative } from '@/utils/a11y';
import { only3x } from '@/utils/asset';

/** Haritadaki resmin kendisi, adı olmadan. Aynı yer her sayfada aynı resimle görünür. */
export function PinPicture({ id, height, maxWidth = 200 }: { id: string; height: number; maxWidth?: number }) {
  const night = useTheme().mode === 'night';
  const pin = PINS[id];
  if (!pin) return null;
  // Görsel yerin noktasına göre ortalıdır; yapının yanındaki boşluk burada kırpılır.
  const [l, t, r, b] = pin.picture;
  const [x, y, w, h] = [l - 3, t - 3, r - l + 6, b - t + 6];
  const k = Math.min(height / h, maxWidth / w);
  return (
    <View {...decorative} style={{ width: w * k, height: h * k, overflow: 'hidden' }}>
      <Image
        source={only3x(night ? pin.night : pin.day)}
        fadeDuration={0}
        style={{ position: 'absolute', left: -(pin.foot[0] + x) * k, top: -(pin.foot[1] + y) * k, width: pin.width * k, height: pin.height * k }}
      />
    </View>
  );
}
