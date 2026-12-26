import type { LatLng } from './distance';

export interface WorldPoint {
  x: number;
  y: number;
}

/**
 * Haritanın düzlemi: Mercator izdüşümü, 1 birim yaklaşık 1 metre. Başlangıç noktası iki
 * şehrin ortasıdır; x doğuya, y güneye büyür. Paftaları basan betik de bunu kullanır.
 */
const RAD = Math.PI / 180;
const ORIGIN = { latitude: 37.2, longitude: 40.98 };
const R = 6378137 * Math.cos(ORIGIN.latitude * RAD);
const mercator = (latitude: number) => Math.log(Math.tan(Math.PI / 4 + (latitude * RAD) / 2));

export function toWorld({ latitude, longitude }: LatLng): WorldPoint {
  return { x: (longitude - ORIGIN.longitude) * RAD * R, y: (mercator(ORIGIN.latitude) - mercator(latitude)) * R };
}
