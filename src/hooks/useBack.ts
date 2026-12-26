import { useRouter } from 'expo-router';
import { useCallback } from 'react';

/** Geri döner. Ekran doğrudan bağlantıyla açıldıysa dönecek yer yoktur; şehre gider. */
export function useBack(): () => void {
  const router = useRouter();
  return useCallback(() => (router.canGoBack() ? router.back() : router.dismissTo('/')), [router]);
}
