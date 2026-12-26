import { useTranslation } from 'react-i18next';
import { Platform, Text, type TextProps, type TextStyle } from 'react-native';

import { typeScale, useTheme, type Palette, type TextVariant } from '@/theme';
import { isRtl } from '@/utils/rtl';

interface TxtProps extends TextProps {
  v?: TextVariant;
  /** Palet anahtarı ya da doğrudan renk. */
  c?: keyof Palette | (string & {});
  /** Ekran okuyucuya başlık olarak duyurulur. */
  heading?: boolean;
}

/**
 * Arapça sayfada Türkçe satır da sağa yaslanır. Telefonda 'left' satırın başı demektir ve
 * yönle birlikte döner; web'de ise gerçek soldur.
 */
const toStart: TextStyle = { textAlign: Platform.OS === 'web' ? 'right' : 'left' };

const base = Platform.OS === 'android' ? { includeFontPadding: false } : null;

/** Her yazı kendi harfiyle dizilir: Türkçe sayfada Arapça ad, Arapça sayfada Türkçe metin. */
const ARABIC = /[\u0600-\u06FF]/;

export function Txt({ v = 'ui', c = 'ink', heading = false, style, ...rest }: TxtProps) {
  const { c: palette, type } = useTheme();
  const rtl = isRtl(useTranslation().i18n.language);
  const color = c in palette ? palette[c as keyof Palette] : c;
  const scale = typeof rest.children === 'string' ? typeScale(ARABIC.test(rest.children) ? 'ar' : 'tr') : type;
  return (
    <Text
      accessibilityRole={heading ? 'header' : undefined}
      maxFontSizeMultiplier={v === 'read' || v === 'lead' ? undefined : 1.5}
      {...rest}
      style={[base, scale[v], rtl ? toStart : null, { color }, style]}
    />
  );
}
