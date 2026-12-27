// Rotalarin yolunu gercek sokaklardan bulur ve haritaya kirmizi iz olarak basar.
//
//   npm i --no-save sharp
//   node scripts/generate-paths.mjs        once generate-map.mjs calismis olmali (sokak verisi)
//
// Yurunen ayaklar sehrin sokak agindan, arabayla gidilenler karayollarindan gecer. Askeri alana ve
// kalenin kayasina giren sokaklar agda yoktur; kalenin ayagi bakis noktasindan baslar.

import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { toWorld } from '../src/utils/world.ts';
import { bench } from './prints/bench.mjs';
import { onCastle } from './prints/castle.mjs';
import { clamp, hex } from './prints/press.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'assets', 'images', 'paths');
const INK = '#B23E1B';

const osm = (name) => JSON.parse(readFileSync(join(root, 'node_modules', '.cache', 'nisibis-osm', `map-${name}.json`), 'utf8')).elements;
const read = (p) => JSON.parse(readFileSync(join(root, 'src', 'data', p), 'utf8'));

/** Yurunurken genis yollardan kacinilir, merdiven biraz pahalidir. */
const WALK = { trunk: 2.2, primary: 1.8, secondary: 1.25, tertiary: 1.1, unclassified: 1, residential: 1, living_street: 0.95, pedestrian: 0.9, footway: 0.95, service: 1.1, steps: 1.2, path: 1.2, track: 1.3, trunk_link: 2.2, primary_link: 1.8, secondary_link: 1.3, tertiary_link: 1.1 };
/** Arabayla gecen sure, km/saat. */
const DRIVE = { motorway: 100, trunk: 85, primary: 75, secondary: 65, tertiary: 50, unclassified: 35, residential: 25, living_street: 12, service: 15, track: 8, trunk_link: 40, primary_link: 40, secondary_link: 35, tertiary_link: 30 };

function network(files, cost) {
  const at = new Map();
  const edges = new Map();
  for (const file of files) {
    const all = osm(file);
    const military = all.filter((e) => (e.tags?.landuse === 'military' || e.tags?.military) && e.geometry).map((e) => e.geometry.map((p) => toWorld({ latitude: p.lat, longitude: p.lon })));
    const inside = (p, ring) => ring.reduce((hit, a, i) => { const b = ring[(i || ring.length) - 1]; return a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x ? !hit : hit; }, false);
    for (const way of all) {
      const k = way.tags?.highway && cost(way.tags);
      if (!k || !way.nodes || way.tags.access === 'private' || way.tags.access === 'no') continue;
      way.nodes.forEach((id, i) => {
        const g = way.geometry[i];
        if (!g) return;
        if (!at.has(id)) {
          const p = toWorld({ latitude: g.lat, longitude: g.lon });
          at.set(id, onCastle(p) || military.some((r) => inside(p, r)) ? null : p);
        }
        const prev = way.nodes[i - 1];
        const [a, b] = [at.get(prev), at.get(id)];
        if (!i || !a || !b) return;
        const w = Math.hypot(a.x - b.x, a.y - b.y) * k;
        for (const [u, v] of [[prev, id], [id, prev]]) {
          if (!edges.has(u)) edges.set(u, []);
          edges.get(u).push([v, w]);
        }
      });
    }
  }
  // En buyuk bagli parca: kopuk bir sokaga baslangic verilmesin.
  const seen = new Map();
  let best = [0, 0];
  let part = 0;
  for (const id of edges.keys()) {
    if (seen.has(id)) continue;
    const stack = [id];
    seen.set(id, ++part);
    let count = 0;
    while (stack.length) { count++; for (const [v] of edges.get(stack.pop())) if (!seen.has(v)) { seen.set(v, part); stack.push(v); } }
    if (count > best[1]) best = [part, count];
  }
  const nodes = [...edges.keys()].filter((id) => seen.get(id) === best[0]);
  /** Duragin cikabilecegi sokaklar: yapinin hangi kapisindan cikilacagini en kisa yol belirler. */
  const doors = (p) => {
    const all = nodes.map((id) => { const q = at.get(id); return [id, Math.hypot(q.x - p.x, q.y - p.y)]; });
    const least = Math.min(...all.map((d) => d[1]));
    return all.filter((d) => d[1] < least + 45);
  };
  return { at, edges, doors };
}

function shortest({ at, edges, doors }, from, to, unit) {
  const starts = doors(from);
  const ends = new Map(doors(to));
  // Kapidan sokaga duz yurunur; bu parca sokaktan pahalidir ki yol evlerin icinden gecmesin.
  const cost = new Map(starts.map(([id, d]) => [id, d * 1.4 * unit]));
  const via = new Map();
  const heap = [...cost].map(([id, d]) => [d, id]).sort((p, q) => p[0] - q[0]);
  let [b, least] = [null, Infinity];
  const swap = (i, j) => { [heap[i], heap[j]] = [heap[j], heap[i]]; };
  while (heap.length) {
    const [d, u] = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      for (let i = 0; ;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; swap(i, m); i = m; }
    }
    if (d >= least) break;
    if (d > cost.get(u)) continue;
    if (ends.has(u) && d + ends.get(u) * 1.4 * unit < least) [b, least] = [u, d + ends.get(u) * 1.4 * unit];
    for (const [v, w] of edges.get(u)) {
      const n = d + w;
      if (n >= (cost.get(v) ?? Infinity)) continue;
      cost.set(v, n);
      via.set(v, u);
      heap.push([n, v]);
      for (let i = heap.length - 1; i && heap[i][0] < heap[(i - 1) >> 1][0]; i = (i - 1) >> 1) swap(i, (i - 1) >> 1);
    }
  }
  if (!b) throw new Error('yol bulunamadi');
  const ids = [b];
  while (via.has(ids[0])) ids.unshift(via.get(ids[0]));
  return [from, ...ids.map((id) => at.get(id)), to];
}

const length = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p.x - pts[i].x, p.y - pts[i].y), 0);

const walkable = Object.fromEntries(['mardin', 'nusaybin'].map((c) => [c, network([c], (t) => WALK[t.highway])]));
const roads = network(['region', 'mardin-wide', 'dara-wide', 'kiziltepe-wide', 'beyazsu-wide', 'morevgin-wide', 'kalecik-wide', 'nusaybin-wide', 'mardin', 'nusaybin', 'dara', 'deyrulzafaran', 'kiziltepe', 'beyazsu', 'girnavaz', 'kalecik', 'morevgin'], (t) => DRIVE[t.highway] && 1 / DRIVE[t.highway]);

/** Nereden bakilirsa bakilsin izin eni ayni gorunsun diye dort boyda basilir: yore, yol, sehir, sokak. */
const SIZES = {
  far: { mpp: 44, u: 60, wide: 330 },
  mid: { mpp: 23, u: 32, wide: 84 },
  town: { mpp: 1.3, u: 2, wide: 12.5 },
  near: { mpp: 0.62, u: 1, wide: 6.6 },
};

async function printLine(file, legs, { mpp, u, wide }, box) {
  const pad = wide * 2.4;
  const all = legs.flat();
  const b = box ?? { x0: Math.min(...all.map((p) => p.x)) - pad, y0: Math.min(...all.map((p) => p.y)) - pad, x1: Math.max(...all.map((p) => p.x)) + pad, y1: Math.max(...all.map((p) => p.y)) + pad };
  const scale = Math.max(mpp, Math.max(b.x1 - b.x0, b.y1 - b.y0) / 2040);
  const [w, h] = [Math.max(8, Math.round((b.x1 - b.x0) / scale)), Math.max(8, Math.round((b.y1 - b.y0) / scale))];
  const frame = { x: b.x0 / u, y: b.y0 / u, width: (b.x1 - b.x0) / u, height: (b.y1 - b.y0) / u };
  const press = bench(frame, (u / scale) * 1.5, { plates: [], keyLine: () => ['#000'], tile: true, wobble: 0.55 });
  const d = legs.map((pts) => `M${pts.map((p) => `${(p.x / u).toFixed(2)} ${(p.y / u).toFixed(2)}`).join('L')}`).join('');
  const mask = await press.only([{ d, line: wide / u }], () => true, 0.25, 0.3, 0.12);
  const [r, g, bl] = hex(INK);
  const px = Buffer.alloc(press.N * 4);
  for (let i = 0; i < press.N; i++) { px[i * 4] = r; px[i * 4 + 1] = g; px[i * 4 + 2] = bl; px[i * 4 + 3] = clamp(mask[i], 0, 255); }
  const out = join(outDir, `${file}@3x.webp`);
  await sharp(px, { raw: { width: press.W, height: press.H, channels: 4 } }).resize(w, h, { fit: 'fill' }).webp({ quality: 40, alphaQuality: 60, effort: 6 }).toFile(out);
  return { file, x: b.x0, y: b.y0, w: b.x1 - b.x0, h: b.y1 - b.y0, px: [w, h], bytes: statSync(out).size };
}

mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) rmSync(join(outDir, f));

const r1 = (v) => Math.round(v * 10) / 10;
const entries = [];
const drives = [];
/** Arabayla gidilen yerlerin uzakligi buradan olculur. */
const CENTRE = { mardin: 'cumhuriyet-meydani', nusaybin: 'barsi-parki' };
const where = (p) => toWorld({ latitude: p.latitude ?? p.approxLatitude, longitude: p.longitude ?? p.approxLongitude });
let bytes = 0;
for (const city of ['mardin', 'nusaybin']) {
  const places = new Map(read(`${city}/places.json`).map((p) => [p.id, p]));
  for (const p of places.values()) if (p.visit.byCar) drives.push(`  '${p.id}': ${Math.round(length(shortest(roads, where(places.get(CENTRE[city])), where(p), 1 / 25)))},`);
  for (const route of read(`${city}/routes.json`)) {
    const stops = route.poiIds.map((id) => {
      const p = places.get(id);
      const at = (p.visit.viewFrom && places.get(p.visit.viewFrom)) || p;
      return { id, car: !!p.visit.byCar, ...where(at) };
    });
    const legs = stops.slice(1).map((b, i) => {
      const a = stops[i];
      const car = a.car || b.car;
      const crow = Math.hypot(a.x - b.x, a.y - b.y);
      let pts = crow < 25 ? [a, b] : shortest(car ? roads : walkable[city], a, b, car ? 1 / 25 : 1);
      // Yan yana iki yerin arasindaki avlu ya da park yolu haritada yoksa blogun cevresi dolasilmaz.
      if (crow < 130 && length(pts) > crow * 2.4) pts = [a, b];
      return { car, pts: pts.map(({ x, y }) => ({ x, y })), meters: Math.round(length(pts)) };
    });
    const drive = legs.some((l) => l.car);
    const shown = legs.filter((l) => l.meters > 5).map((l) => l.pts);
    const id = `${city}-${route.id.replace(`${city}-`, '')}`;
    const sheets = {};
    if (drive) {
      sheets.far = await printLine(`${id}-far`, shown, SIZES.far);
      sheets.mid = await printLine(`${id}-mid`, shown, SIZES.mid);
    }
    // Arabali rotada sokak boyundaki iz yalnizca sehrin icinde basilir.
    const town = stops.filter((s) => !s.car);
    if (!drive || town.length) {
      const c = drive && { x0: Math.min(...town.map((s) => s.x)) - 500, y0: Math.min(...town.map((s) => s.y)) - 700, x1: Math.max(...town.map((s) => s.x)) + 500, y1: Math.max(...town.map((s) => s.y)) + 700 };
      for (const k of ['town', 'near']) sheets[k] = await printLine(`${id}-${k}`, shown, SIZES[k], c || undefined);
    }
    bytes += Object.values(sheets).reduce((s, q) => s + q.bytes, 0);
    const line = (q) => `{ x: ${r1(q.x)}, y: ${r1(q.y)}, w: ${r1(q.w)}, h: ${r1(q.h)}, px: [${q.px.join(', ')}], source: require('../../assets/images/paths/${q.file}.webp') }`;
    entries.push(`  '${route.id}': { legs: [${legs.map((l) => l.meters).join(', ')}], ${Object.entries(sheets).map(([k, q]) => `${k}: ${line(q)}`).join(', ')} },`);
    const crow = legs.reduce((s, l) => s + Math.hypot(l.pts.at(-1).x - l.pts[0].x, l.pts.at(-1).y - l.pts[0].y), 0);
    console.log(id.padEnd(34), `${legs.reduce((s, l) => s + l.meters, 0)} m (kus ucusu ${Math.round(crow)})`, legs.map((l) => `${l.car ? 'araba ' : ''}${l.meters}`).join(' + '));
  }
}
writeFileSync(
  join(root, 'src', 'art', 'paths.ts'),
  `// scripts/generate-paths.mjs uretir; elle duzenlenmez. Veri: © OpenStreetMap contributors (ODbL).
import type { ImageRequireSource } from 'react-native';

/** Rotanın haritaya basılı izi. Yeri düzlemde, metre. */
export interface PathSheet {
  x: number;
  y: number;
  w: number;
  h: number;
  px: [number, number];
  source: ImageRequireSource;
}

export interface RoutePath {
  /** Duraktan durağa, sokaklardan ölçülen yol, metre. */
  legs: number[];
  /** Yöreden, yoldan, şehirden ve sokaktan bakınca. */
  far?: PathSheet;
  mid?: PathSheet;
  town?: PathSheet;
  near?: PathSheet;
}

export const ROUTE_PATHS: Record<string, RoutePath> = {
${entries.join('\n')}
};

/** Arabayla gidilen yerlerin şehir merkezinden yoldan uzaklığı, metre. */
export const DRIVES: Record<string, number> = {
${drives.join('\n')}
};
`,
);
console.log(drives.join(' '));
console.log(`${readdirSync(outDir).length} iz, ${(bytes / 1024).toFixed(0)} KB`);
