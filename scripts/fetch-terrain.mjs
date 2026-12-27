// Arazi yuksekliklerini bir kez indirir: NASA SRTM (kamu mali), opentopodata.org uzerinden.
//   node scripts/fetch-terrain.mjs
// Sonuc node_modules/.cache/nisibis-osm/terrain-*.json; generate-map.mjs yamac cizgilerini bundan cizer.

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cache = join(dirname(fileURLToPath(import.meta.url)), '..', 'node_modules', '.cache', 'nisibis-osm');

/** [guney, bati, kuzey, dogu], izgara araligi derece. */
const AREAS = {
  mardin: { box: [37.299, 40.709, 37.3245, 40.7575], step: [0.0004, 0.0005] },
  'mardin-wide': { box: [37.212, 40.662, 37.371, 40.828], step: [0.0015, 0.0018] },
  'dara-wide': { box: [37.11, 40.87, 37.25, 41.022], step: [0.002, 0.0024] },
  region: { box: [36.44, 40.38, 38.0, 41.78], step: [0.0165, 0.018] },
  'beyazsu-wide': { box: [37.156, 41.257, 37.296, 41.409], step: [0.002, 0.0024] },
  beyazsu: { box: [37.214, 41.318, 37.238, 41.348], step: [0.0005, 0.0006] },
  'nusaybin-wide': { box: [37.02, 41.14, 37.14, 41.29], step: [0.0013, 0.0016] },
  dara: { box: [37.165, 40.93, 37.193, 40.962], step: [0.0005, 0.0006] },
  girnavaz: { box: [37.0945, 41.2165, 37.1165, 41.2445], step: [0.0004, 0.0005] },
  kalecik: { box: [37.139, 41.228, 37.161, 41.2568], step: [0.0005, 0.0006] },
  morevgin: { box: [37.1565, 41.394, 37.179, 41.4228], step: [0.0005, 0.0006] },
  'kalecik-wide': { box: [37.08, 41.165, 37.222, 41.319], step: [0.002, 0.0024] },
  'morevgin-wide': { box: [37.097, 41.331, 37.239, 41.485], step: [0.002, 0.0024] },
};

const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

mkdirSync(cache, { recursive: true });
for (const [name, { box: [s, w, n, e], step: [dLat, dLon] }] of Object.entries(AREAS)) {
  const file = join(cache, `terrain-${name}.json`);
  if (existsSync(file) && !process.argv.includes('--refresh')) {
    console.log(name, 'onbellekte');
    continue;
  }
  const rows = Math.round((n - s) / dLat) + 1;
  const cols = Math.round((e - w) / dLon) + 1;
  const points = Array.from({ length: rows * cols }, (_, i) => [n - Math.floor(i / cols) * dLat, w + (i % cols) * dLon]);
  const heights = [];
  for (let i = 0; i < points.length; i += 100) {
    const locations = points.slice(i, i + 100).map(([a, b]) => `${a.toFixed(5)},${b.toFixed(5)}`).join('|');
    for (let attempt = 0; ; attempt++) {
      const res = await fetch('https://api.opentopodata.org/v1/srtm30m', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ locations, interpolation: 'cubic' }),
      }).catch(() => null);
      if (res?.ok) {
        heights.push(...(await res.json()).results.map((r) => Math.round((r.elevation ?? 0) * 10) / 10));
        break;
      }
      if (attempt > 5) throw new Error(`${name}: ${res?.status}`);
      await wait(3000 * (attempt + 1));
    }
    await wait(1100);
  }
  writeFileSync(file, JSON.stringify({ rows, cols, north: n, west: w, dLat, dLon, heights }));
  console.log(name, `${cols}x${rows}`, `${Math.min(...heights)}..${Math.max(...heights)} m`);
}
