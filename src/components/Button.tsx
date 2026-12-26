import { Pressable, type StyleProp, type ViewStyle } from 'react-native';

import type { IconName } from '@/brand/iconArt';
import { makeStyles, useTheme } from '@/theme';
import { hapticLight } from '@/utils/haptics';
import { Icon } from './Icon';
import { Txt } from './Txt';

interface ButtonProps {
  label: string;
  onPress: () => void;
  /** solid: ekranın tek ana eylemi. quiet: ikincil. link: altı çizili yazı. */
  kind?: 'solid' | 'quiet' | 'link';
  tone?: 'normal' | 'alert';
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, onPress, kind = 'solid', tone = 'normal', style }: ButtonProps) {
  const { c } = useTheme();
  const s = useStyles();
  const tint = kind === 'solid' ? c.ground : tone === 'alert' ? c.alert : kind === 'link' ? c.accent : c.ink;
  return (
    <Pressable
      onPress={() => {
        hapticLight();
        onPress();
      }}
      accessibilityRole="button"
      hitSlop={kind === 'link' ? 8 : undefined}
      style={({ pressed }) => [s[kind], pressed && s.pressed, style]}
    >
      <Txt v="uiStrong" c={tint} maxFontSizeMultiplier={1.4} style={kind === 'link' ? s.underlined : s.label}>{label}</Txt>
    </Pressable>
  );
}

interface IconButtonProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({ icon, label, onPress, color, style }: IconButtonProps) {
  const s = useStyles();
  return (
    <Pressable
      onPress={() => {
        hapticLight();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      style={({ pressed }) => [s.icon, pressed && s.pressed, style]}
    >
      <Icon name={icon} size={22} color={color} />
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  solid: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 10, backgroundColor: c.ink },
  quiet: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 10, borderWidth: 1.5, borderColor: c.ink },
  link: { minHeight: 32, justifyContent: 'center', alignSelf: 'flex-start' },
  pressed: { opacity: 0.6 },
  label: { textAlign: 'center' },
  underlined: { textDecorationLine: 'underline' },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
}));
