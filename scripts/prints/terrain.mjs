// NASA'nin yukseklik olcumu (scripts/fetch-terrain.mjs indirir) ve ondan hesaplanan egim.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { toWorld } from '../../src/utils/world.ts';
import { clamp } from './press.mjs';

const cacheDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'node_modules', '.cache', 'nisibis-osm');

/** En ince izgaradan yukseklik ve egim; veri yoksa duz sayilir. */
const GRIDS = ['mardin', 'dara', 'girnavaz', 'kalecik', 'morevgin', 'mardin-wide', 'nusaybin-wide', 'kalecik-wide', 'morevgin-wide', 'region'].flatMap((name) => {
  const file = join(cacheDir, `terrain-${name}.json`);
  if (!existsSync(file)) {
    console.warn(`terrain-${name} yok; once: node scripts/fetch-terrain.mjs`);
    return [];
  }
  const g = JSON.parse(readFileSync(file, 'utf8'));
  const a = toWorld({ latitude: g.north, longitude: g.west });
  const b = toWorld({ latitude: g.north - (g.rows - 1) * g.dLat, longitude: g.west + (g.cols - 1) * g.dLon });
  return [{ name, ...g, x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y }];
});
const gridAt = (x, y) => GRIDS.find((g) => x >= g.x && y >= g.y && x <= g.x + g.w && y <= g.y + g.h) ?? GRIDS.at(-1);

export function height(x, y, g = gridAt(x, y)) {
  const c = clamp(((x - g.x) / g.w) * (g.cols - 1), 0, g.cols - 1.001);
  const r = clamp(((y - g.y) / g.h) * (g.rows - 1), 0, g.rows - 1.001);
  const [i, j] = [Math.floor(c), Math.floor(r)];
  const [fx, fy] = [c - i, r - j];
  const at = (q, p) => g.heights[q * g.cols + p];
  return (at(j, i) * (1 - fx) + at(j, i + 1) * fx) * (1 - fy) + (at(j + 1, i) * (1 - fx) + at(j + 1, i + 1) * fx) * fy;
}
/** Yokus asagi yon ve diklik (0.5 = yuzde elli). */
export function slope(x, y, reach) {
  const g = gridAt(x, y);
  const dx = (height(x + reach, y, g) - height(x - reach, y, g)) / (2 * reach);
  const dy = (height(x, y + reach, g) - height(x, y - reach, g)) / (2 * reach);
  const steep = Math.hypot(dx, dy);
  return { steep, dx: -dx / (steep || 1), dy: -dy / (steep || 1) };
}
