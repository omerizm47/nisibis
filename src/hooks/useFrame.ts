import { Platform, useWindowDimensions } from 'react-native';

/** Web önizlemesinde uygulama telefon genişliğinde bir çerçevede durur. */
export const WEB_FRAME = 440;

/** Uygulamanın kapladığı alan. */
export function useFrame(): { width: number; height: number } {
  const { width, height } = useWindowDimensions();
  return { width: Platform.OS === 'web' ? Math.min(width, WEB_FRAME) : width, height };
}
