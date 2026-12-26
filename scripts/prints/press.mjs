// Baski betiklerinin ortak araclari: tohumlu gurultu ve kucuk hesaplar.

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

export function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Yumusak deger gurultusu, -1..1. `cell` dalganin boyu. */
export function noise(w, h, cell, seed) {
  const gw = Math.ceil(w / cell) + 3;
  const rnd = random(seed);
  const grid = new Float32Array(gw * (Math.ceil(h / cell) + 3)).map(() => rnd() * 2 - 1);
  const ix = new Int32Array(w);
  const fx = new Float32Array(w);
  for (let x = 0; x < w; x++) {
    ix[x] = (x / cell) | 0;
    fx[x] = smooth(x / cell - ix[x]);
  }
  const out = new Float32Array(w * h);
  for (let y = 0, o = 0; y < h; y++) {
    const iy = (y / cell) | 0;
    const fy = smooth(y / cell - iy);
    const a = iy * gw;
    for (let x = 0; x < w; x++, o++) {
      const i = a + ix[x];
      const top = grid[i] + (grid[i + 1] - grid[i]) * fx[x];
      const low = grid[i + gw] + (grid[i + gw + 1] - grid[i + gw]) * fx[x];
      out[o] = top + (low - top) * fy;
    }
  }
  return out;
}

/** Ayni gurultu, ama her nokta kendi yerinden hesaplanir: yan yana basilan parcalar birbirini tutar. */
export function tileNoise(x0, y0, w, h, cell, seed) {
  const lattice = (i, j) => {
    let t = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(seed, 2147483629)) | 0;
    t = Math.imul(t ^ (t >>> 13), 1274126177);
    return (((t ^ (t >>> 16)) >>> 0) / 4294967296) * 2 - 1;
  };
  const gx = Math.floor(x0 / cell);
  const gw = Math.floor((x0 + w) / cell) - gx + 2;
  const row = (j) => Float32Array.from({ length: gw }, (_, i) => lattice(gx + i, j));
  const ix = new Int32Array(w);
  const fx = new Float32Array(w);
  for (let x = 0; x < w; x++) {
    const v = (x0 + x) / cell;
    ix[x] = Math.floor(v) - gx;
    fx[x] = smooth(v - Math.floor(v));
  }
  const out = new Float32Array(w * h);
  let at = null;
  let a;
  let b;
  for (let y = 0, o = 0; y < h; y++) {
    const v = (y0 + y) / cell;
    const iy = Math.floor(v);
    if (iy !== at) {
      a = at === iy - 1 ? b : row(iy);
      b = row(iy + 1);
      at = iy;
    }
    const fy = smooth(v - iy);
    for (let x = 0; x < w; x++, o++) {
      const i = ix[x];
      const top = a[i] + (a[i + 1] - a[i]) * fx[x];
      const low = b[i] + (b[i + 1] - b[i]) * fx[x];
      out[o] = top + (low - top) * fy;
    }
  }
  return out;
}

export function add(...parts) {
  const out = new Float32Array(parts[0][0].length);
  for (const [field, k] of parts) for (let i = 0; i < out.length; i++) out[i] += field[i] * k;
  return out;
}
