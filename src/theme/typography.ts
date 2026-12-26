import type { TextStyle } from 'react-native';

/**
 * Alegreya uzun metin için çizilmiş, kalem izi taşıyan bir kitap harfidir; adlar ve metin
 * onunla, saat ve mesafe gibi bilgiler aynı ailenin serifsiziyle yazılır. Arapça, Bulak
 * matbaasının neshinden gelen Amiri ile dizilir.
 */
export const fonts = {
  display: 'Alegreya_800ExtraBold',
  strong: 'Alegreya_700Bold',
  text: 'Alegreya_400Regular',
  ui: 'AlegreyaSans_500Medium',
  uiStrong: 'AlegreyaSans_700Bold',
} as const;

const arabicFonts: Record<string, string> = {
  [fonts.display]: 'Amiri_700Bold',
  [fonts.strong]: 'Amiri_700Bold',
  [fonts.text]: 'Amiri_400Regular',
  [fonts.ui]: 'Amiri_400Regular',
  [fonts.uiStrong]: 'Amiri_700Bold',
};

export type TextVariant = 'display' | 'title' | 'heading' | 'name' | 'ui' | 'uiStrong' | 'small' | 'smallStrong' | 'tiny' | 'lead' | 'read';

export type TypeScale = Record<TextVariant, TextStyle>;

const latin: TypeScale = {
  display: { fontFamily: fonts.display, fontSize: 36, lineHeight: 38, letterSpacing: -0.4 },
  title: { fontFamily: fonts.display, fontSize: 28, lineHeight: 31, letterSpacing: -0.2 },
  heading: { fontFamily: fonts.display, fontSize: 22, lineHeight: 27 },
  name: { fontFamily: fonts.strong, fontSize: 18.5, lineHeight: 23 },
  ui: { fontFamily: fonts.ui, fontSize: 16.5, lineHeight: 22 },
  uiStrong: { fontFamily: fonts.uiStrong, fontSize: 16.5, lineHeight: 22 },
  small: { fontFamily: fonts.ui, fontSize: 14.5, lineHeight: 19 },
  smallStrong: { fontFamily: fonts.uiStrong, fontSize: 14.5, lineHeight: 19 },
  tiny: { fontFamily: fonts.ui, fontSize: 12.5, lineHeight: 16 },
  lead: { fontFamily: fonts.text, fontSize: 20, lineHeight: 28 },
  read: { fontFamily: fonts.text, fontSize: 18, lineHeight: 27 },
};

/** Nesih daha yüksek satır ister; harf aralığı bitişik yazıyı koparır. */
const arabic = Object.fromEntries(
  Object.entries(latin).map(([variant, style]) => [
    variant,
    {
      fontFamily: arabicFonts[style.fontFamily as string],
      fontSize: Math.round((style.fontSize as number) * 1.06 * 2) / 2,
      lineHeight: Math.round((style.lineHeight as number) * 1.42),
      letterSpacing: 0,
    },
  ]),
) as TypeScale;

export const typeScale = (language: string): TypeScale => (language.startsWith('ar') ? arabic : latin);
