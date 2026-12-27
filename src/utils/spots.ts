import type { Pin } from '@/art/pins';
import type { CityId } from '@/types';
import { clamp, lookAt, ramp, type Camera, type Inset, type Size } from './camera.ts';

/**
 * Haritadaki bir resim. `city`: şehirde yürünen yer. `road`: arabayla gidilen yer.
 * `town`: uzaktan bakınca şehrin kendisi.
 */
export interface Spot {
  id: string;
  kind: 'city' | 'road' | 'town';
  x: number;
  y: number;
  /** Şehrinin (yolda ise yörenin) bütünü görünürken kameranın yakınlığı. */
  z0: number;
  pin: Pick<Pin, 'picture' | 'shift' | 'near' | 'far'>;
  /** Seçili dildeki basılı adın eni ve alt kenarı. */
  name: readonly [number, number];
}

/** Kalenin resmi, kaydındaki eteğe değil kayanın üstüne konur. Yol tarifi zaten bakış noktasına verilir. */
export const STANDS: Record<string, { latitude: number; longitude: number }> = { 'mardin-kalesi': { latitude: 37.31635, longitude: 40.7388 } };

/** Uzaktan bakınca şehrin resminin durduğu yer. */
export const TOWNS: Record<CityId, { latitude: number; longitude: number }> = { mardin: { latitude: 37.3135, longitude: 40.7395 }, nusaybin: { latitude: 37.069, longitude: 41.2155 } };

export interface Pose {
  /** Gerçek noktasından ne kadar açıkta, nokta olarak. */
  dx: number;
  dy: number;
  scale: number;
  opacity: number;
}

/** Resimler 390 noktalık ekrana göre yerleştirildi; dar ya da kısa telefonda birlikte küçülür, büyük yazı seçilince birbirini örtmeyecek kadar büyürler. */
export const fitTo = ({ width, height, text = 1 }: Size): number => {
  'worklet';
  return clamp(Math.min(width / 390, height / 737), 0.74, 1.16) * clamp(text, 1, 1.12);
};

/** Resim noktasından bundan fazla açıktaysa aradaki çizgi görünür. */
export const THREAD = 13;

/** Bu yakınlıkta resmin yeri, boyu ve görünürlüğü. `far`: yörenin bütünü görünürkenki yakınlık. */
export function poseOf(spot: Pick<Spot, 'kind' | 'z0' | 'pin'>, z: number, far: number, fit: number): Pose {
  'worklet';
  const { kind, z0, pin } = spot;
  if (kind === 'city') {
    const loose = 1 - ramp(z, z0 * 1.05, z0 * 3);
    return {
      dx: ((pin.shift?.[0] ?? 0) * loose + (pin.near?.[0] ?? 0) * (1 - loose)) * fit,
      dy: ((pin.shift?.[1] ?? 0) * loose + (pin.near?.[1] ?? 0) * (1 - loose)) * fit,
      scale: (0.94 + 0.18 * ramp(z, z0 * 1.05, z0 * 3)) * Math.min(1, Math.sqrt(z / z0)) * fit,
      opacity: ramp(z, z0 * 0.42, z0 * 0.62),
    };
  }
  const loose = 1 - ramp(z, far * 1.3, far * 7);
  return {
    dx: (pin.far?.[0] ?? 0) * loose * fit,
    dy: (pin.far?.[1] ?? 0) * loose * fit,
    scale: (kind === 'town' ? 0.96 : 0.8 + 0.3 * ramp(z, far * 1.3, far * 22)) * fit,
    opacity: kind === 'town' ? 1 - ramp(z, z0 * 0.24, z0 * 0.42) : 1,
  };
}

/**
 * Açığa kaydırılmış resimden noktasına inen çizginin resim tarafındaki ucu, noktaya göre. Resim yukarıdaysa
 * çizgi adın kutusuna değdiği yerde biter, yazının üstünden geçmez.
 */
export function threadEnd({ name }: Pick<Spot, 'name'>, { dx, dy, scale }: Pose): [number, number] {
  'worklet';
  if (dy >= 0) return [dx, dy];
  const bottom = dy + name[1] * scale;
  const beside = 1 - ((name[0] / 2) * scale + 3) / Math.max(1, Math.abs(dx));
  const t = Math.max(0, beside, Math.min(1, -bottom / 6));
  return [dx * t, Math.min(0, bottom) * t];
}

/** Resmin ve adının ekrandaki kutusu, noktasına göre: [sol, üst, sağ, alt]. */
export function boxOf({ pin, name }: Pick<Spot, 'pin' | 'name'>, pose: Pose): [number, number, number, number] {
  'worklet';
  const half = name[0] / 2;
  return [
    pose.dx + Math.min(pin.picture[0], -half) * pose.scale,
    pose.dy + pin.picture[1] * pose.scale,
    pose.dx + Math.max(pin.picture[2], half) * pose.scale,
    pose.dy + name[1] * pose.scale,
  ];
}

interface Framing {
  margin?: number;
  /** Bundan fazla yaklaşılmaz. */
  most?: number;
  /** Yörenin bütünü görünürkenki yakınlık; aranan zaten oysa verilmez. */
  far?: number;
}

/**
 * Bütün resimleri adlarıyla birlikte ekrana sığdıran kamera. Resmin `z0`'ı yoksa aranan yakınlık
 * odur: şehrin (yolda ise yörenin) bütünü.
 */
export function frameSpots(spots: (Omit<Spot, 'z0'> & { z0?: number })[], size: Size, inset: Inset, { margin = 13, most = Infinity, far }: Framing = {}): Camera {
  const fit = fitTo(size);
  const xs = spots.map((s) => s.x);
  const ys = spots.map((s) => s.y);
  let z = Math.min(most, Math.min(size.width / Math.max(1, Math.max(...xs) - Math.min(...xs)), size.height / Math.max(1, Math.max(...ys) - Math.min(...ys))) * 0.8);
  let box = [0, 0, 0, 0];
  // Resimlerin boyu ekranda değişmediği için sığan yakınlık birkaç adımda bulunur.
  for (let i = 0; i < 24; i++) {
    box = spots.reduce((b, s) => {
      const pose = poseOf({ ...s, z0: s.z0 ?? z }, z, far ?? z, fit);
      const [l, t, r, d] = boxOf(s, pose);
      // Açıkta duran resmin gerçek noktası da görünsün.
      const dot = Math.hypot(pose.dx, pose.dy) > THREAD ? 5 : -Infinity;
      return [Math.min(b[0], s.x * z + Math.min(l, -dot)), Math.min(b[1], s.y * z + Math.min(t, -dot)), Math.max(b[2], s.x * z + Math.max(r, dot)), Math.max(b[3], s.y * z + Math.max(d, dot))];
    }, [Infinity, Infinity, -Infinity, -Infinity]);
    const room = Math.min((size.width - margin * 2) / (box[2] - box[0]), (size.height - inset.top - inset.bottom - margin * 2) / (box[3] - box[1]));
    if (Math.abs(room - 1) < 0.002 || (room > 1 && z === most)) break;
    z = Math.min(most, z * (1 + (room - 1) * 0.7));
  }
  return lookAt({ x: (box[0] + box[2]) / 2 / z, y: (box[1] + box[3]) / 2 / z }, z, inset);
}

/**
 * Dokunulan resim: parmak kutusunun içindeyse o, değilse yakındaki. Üst üste binenlerde
 * ortası parmağa en yakın olan seçilir.
 */
export function hit(spots: Spot[], cam: Camera, size: Size, far: number, x: number, y: number): string | null {
  'worklet';
  const fit = fitTo(size);
  let best: string | null = null;
  let least = 26;
  for (const s of spots) {
    const pose = poseOf(s, cam.z, far, fit);
    if (pose.opacity < 0.5) continue;
    const [l, t, r, b] = boxOf(s, pose);
    const px = x - (size.width / 2 + (s.x - cam.x) * cam.z);
    const py = y - (size.height / 2 + (s.y - cam.y) * cam.z);
    const out = Math.hypot(Math.max(l - px, 0, px - r), Math.max(t - py, 0, py - b));
    // Kutunun içinde: ortaya uzaklık küçük bir eksi değer verir, dışarıdakileri hep geçer.
    const score = out > 0 ? out : -40 + Math.hypot((px - (l + r) / 2) / (r - l), (py - (t + b) / 2) / (b - t)) * 20;
    if (score < least) {
      least = score;
      best = s.id;
    }
  }
  return best;
}
