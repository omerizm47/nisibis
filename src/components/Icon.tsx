import { useTranslation } from 'react-i18next';
import Svg, { Path } from 'react-native-svg';

import { ICONS, type IconName } from '@/brand/iconArt';
import { useTheme } from '@/theme';
import { decorative } from '@/utils/a11y';
import { isRtl } from '@/utils/rtl';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
}

export function Icon({ name, size = 24, color }: IconProps) {
  const { c } = useTheme();
  const { language } = useTranslation().i18n;
  // Geri oku, sağdan sola yazılan dillerde öteki yöne bakar.
  const mirrored = name === 'back' && isRtl(language);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...decorative} style={mirrored ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Path d={ICONS[name]} stroke={color ?? c.ink} strokeWidth={2.1} fill="none" />
    </Svg>
  );
}
