import { Linking, Platform, Share } from 'react-native';
import type { LatLng } from './distance';

/** Bir koordinatı Google Haritalar arama bağlantısına çevirir (paylaşım için uygundur). */
export function mapsUrl(coord: LatLng): string {
  return `https://www.google.com/maps/search/?api=1&query=${coord.latitude},${coord.longitude}`;
}

export type Travel = 'walking' | 'driving';

/** Yol tarifi için Google Haritalar evrensel bağlantısı. */
export function directionsUrl(coord: LatLng, travel: Travel): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${coord.latitude},${coord.longitude}&travelmode=${travel}`;
}

/**
 * Cihazın varsayılan harita uygulamasında yol tarifini açar.
 * iOS'ta Apple Haritalar denenir; başarısız olursa veya diğer platformlarda
 * Google Haritalar evrensel bağlantısına düşülür.
 */
export async function openDirections(coord: LatLng, travel: Travel): Promise<void> {
  const fallback = directionsUrl(coord, travel);
  const latlng = `${coord.latitude},${coord.longitude}`;
  const flag = travel === 'walking' ? 'w' : 'd';
  const primary = Platform.OS === 'ios' ? `http://maps.apple.com/?daddr=${latlng}&dirflg=${flag}` : fallback;
  try {
    if (primary !== fallback) {
      const ok = await Linking.canOpenURL(primary);
      await Linking.openURL(ok ? primary : fallback);
    } else {
      await Linking.openURL(fallback);
    }
  } catch {
    try {
      await Linking.openURL(fallback);
    } catch {
      // Açılamazsa sessizce yok say.
    }
  }
}

/** Saatleri belli olmayan yeri sormak için Mardin İl Kültür ve Turizm Müdürlüğü’nü arar. */
export function callTourismOffice(): void {
  // Telefon edemeyen cihazda sessizce yok sayılır; numara ekranda yazılıdır.
  Linking.openURL('tel:+904822801300').catch(() => {});
}

/** Sistem paylaşım sayfasını açar. İptal/hata durumunda sessizce yok sayılır. */
export async function shareContent(message: string, title?: string): Promise<void> {
  try {
    await Share.share({ message, title });
  } catch {
    // Kullanıcı iptal etti veya desteklenmiyor.
  }
}
