import * as Location from 'expo-location';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Linking } from 'react-native';

export type LocationPermission = 'granted' | 'denied' | 'undetermined';

export interface LocationContextValue {
  permission: LocationPermission;
  location: Location.LocationObjectCoords | null;
  /** İzni ister; izin verilirse konum takibini başlatır. */
  requestPermission: () => Promise<boolean>;
}

const LocationContext = createContext<LocationContextValue | undefined>(undefined);

function toPermission(status: Location.PermissionStatus): LocationPermission {
  if (status === 'granted') return 'granted';
  if (status === 'denied') return 'denied';
  return 'undetermined';
}

/**
 * Konum izni ve canlı konum. Bütün ekranlar tek takibi paylaşır.
 * Konum yalnızca uygulama açıkken (foreground) izlenir; sunucuya gönderilmez.
 */
export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [permission, setPermission] = useState<LocationPermission>('undetermined');
  const [location, setLocation] = useState<Location.LocationObjectCoords | null>(null);
  const subRef = useRef<Location.LocationSubscription | null>(null);

  const startWatching = useCallback(async () => {
    if (subRef.current) return;
    try {
      // Tek seferlik konum isteği bina içinde hiç dönmeyebilir ve takibi de bekletirdi.
      // Bilinen son konum hemen gösterilir, gerisini takip getirir. Duyarlık yüksek:
      // "buradasın" demek için yüz metrelik hata çok fazla.
      const last = await Location.getLastKnownPositionAsync({ maxAge: 10 * 60_000 });
      if (last) setLocation(last.coords);
      const sub = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 10, timeInterval: 4000 },
        (loc) => setLocation(loc.coords),
      );
      // İki istek yarışırsa ilk abonelik kalır, ikincisi hemen bırakılır.
      if (subRef.current) sub.remove();
      else subRef.current = sub;
    } catch {
      // Konum alınamazsa sessizce devam et.
    }
  }, []);

  const evaluate = useCallback(
    async (request: boolean): Promise<boolean> => {
      const mevcut = await Location.getForegroundPermissionsAsync();
      // canAskAgain istekten SONRA yalnızca "kullanıcı hayır dedi" demektir. Sistemin
      // hiç sormayacağını istekten ÖNCE bilmek gerekir, yoksa ilk ret bile kullanıcıyı
      // sistem ayarlarına atardı.
      const sistemSormaz = mevcut.status !== 'granted' && !mevcut.canAskAgain;
      let perm = mevcut;
      if (request && mevcut.status !== 'granted' && mevcut.canAskAgain) {
        perm = await Location.requestForegroundPermissionsAsync();
      }
      const status = toPermission(perm.status);
      setPermission(status);
      if (status === 'granted') {
        await startWatching();
        return true;
      }
      // Kalıcı olarak reddedildiyse (tekrar sorulamıyorsa) sistem ayarlarına yönlendir.
      if (request && sistemSormaz) {
        void Linking.openSettings();
      }
      return false;
    },
    [startWatching],
  );

  const requestPermission = useCallback(() => evaluate(true), [evaluate]);

  useEffect(() => {
    void evaluate(false);
    // Kullanıcı izni sistem ayarlarından değiştirip dönerse durum eskimesin.
    const app = AppState.addEventListener('change', (s) => {
      if (s === 'active') void evaluate(false);
    });
    return () => {
      app.remove();
      subRef.current?.remove();
      subRef.current = null;
    };
  }, [evaluate]);

  const value = useMemo(() => ({ permission, location, requestPermission }), [permission, location, requestPermission]);
  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useLocation(): LocationContextValue {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error('useLocation, LocationProvider içinde kullanılmalıdır.');
  }
  return ctx;
}
