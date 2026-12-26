import { Platform, type ViewStyle } from 'react-native';

/** Yalnızca süs olan çizimler ekran okuyucudan gizlenir. */
export const decorative =
  Platform.OS === 'web'
    ? { 'aria-hidden': true as const }
    : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };

/**
 * Coğrafya aynalanmaz: siluet ve şehir adları sağdan sola yazılan dillerde de batıdan
 * doğuya dizilir. Yatay kaydırılan alanlar da buna uyar, çünkü kaydırma konumu iki
 * platformda ters yönlerde sayılır. Web'de öznitelik, telefonda stil gerekir.
 */
export const westToEast: { dir?: 'ltr' } = Platform.OS === 'web' ? { dir: 'ltr' } : {};
export const westToEastStyle: ViewStyle | null = Platform.OS === 'web' ? null : { direction: 'ltr' };
