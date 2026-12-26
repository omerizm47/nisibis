import type { WorldPoint } from './world';

/**
 * Haritanın kamerası. Ekranın ortası düzlemde hangi noktaya bakıyor, 1 metre ekranda kaç
 * nokta? Hesaplar arayüz iş parçacığında da çalışır, bu yüzden hepsi 'worklet'tir.
 */
export interface Camera extends WorldPoint {
  z: number;
}

export interface Box extends WorldPoint {
  w: number;
  h: number;
}

export interface Size {
  width: number;
  height: number;
  /** Kullanıcının seçtiği yazı büyüklüğü; 1 olağan boydur. */
  text?: number;
}

/** Ekranın üstteki ve alttaki panellerle örtülen payları. */
export interface Inset {
  top: number;
  bottom: number;
}

export const clamp = (v: number, a: number, b: number): number => {
  'worklet';
  return v < a ? a : v > b ? b : v;
};

/** Yakınlık `a`dan `b`ye geçerken 0'dan 1'e yumuşakça çıkar; göz oranlara baktığı için logaritmiktir. */
export const ramp = (z: number, a: number, b: number): number => {
  'worklet';
  const t = clamp(Math.log(z / a) / Math.log(b / a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Noktayı, panellerin örtmediği alanın ortasına getiren kamera. */
export function lookAt(p: WorldPoint, z: number, inset: Inset): Camera {
  'worklet';
  return { x: p.x, y: p.y - (inset.top - inset.bottom) / 2 / z, z };
}

/** Parmağın altındaki nokta yerinde kalarak yakınlaşır. */
export function zoomAround(cam: Camera, size: Size, fx: number, fy: number, z: number): Camera {
  'worklet';
  const k = 1 / cam.z - 1 / z;
  return { x: cam.x + (fx - size.width / 2) * k, y: cam.y + (fy - size.height / 2) * k, z };
}

/** Kutunun içinde kalan en yakın nokta. */
export function within(p: WorldPoint, box: Box): WorldPoint {
  'worklet';
  return { x: clamp(p.x, box.x, box.x + box.w), y: clamp(p.y, box.y, box.y + box.h) };
}

const RHO = 1.42;
const cosh = (v: number) => {
  'worklet';
  return (Math.exp(v) + Math.exp(-v)) / 2;
};

/** İki kamera arasındaki yolun katsayıları (van Wijk ve Nuij, 2003). */
function path(a: Camera, b: Camera, width: number) {
  'worklet';
  const [w0, w1] = [width / a.z, width / b.z];
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  if (d < 1e-3 * w0) return { w0, d: 0, r0: 0, s: Math.log(w1 / w0) / RHO };
  const q = RHO ** 4 * d * d;
  const b0 = (w1 * w1 - w0 * w0 + q) / (2 * w0 * RHO * RHO * d);
  const b1 = (w1 * w1 - w0 * w0 - q) / (2 * w1 * RHO * RHO * d);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
  return { w0, d, r0, s: (Math.log(Math.sqrt(b1 * b1 + 1) - b1) - r0) / RHO };
}

/** Uzak bir yere giderken önce yükselir, sonra iner; göz yolu kaybetmez. `t` 0..1. */
export function flightAt(a: Camera, b: Camera, width: number, t: number): Camera {
  'worklet';
  if (t <= 0) return a;
  if (t >= 1) return b;
  const { w0, d, r0, s } = path(a, b, width);
  if (!d) return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z * Math.exp(-RHO * s * t) };
  const r = RHO * s * t + r0;
  const u = ((w0 / (RHO * RHO * d)) * (cosh(r0) * Math.tanh(r) - Math.sinh(r0))) as number;
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: (a.z * cosh(r)) / cosh(r0) };
}

/** Yolun uzunluğuna göre süre: komşu durağa göz kırpması, öteki şehre bir nefes. */
export function flightMs(a: Camera, b: Camera, width: number): number {
  return Math.round(clamp(Math.abs(path(a, b, width).s) * 430, 320, 1900));
}
