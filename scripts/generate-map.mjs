// Haritayi basar. Sokaklar ve evler OpenStreetMap'teki gercek yerleriyle, yamaclar NASA'nin
// yukseklik olcumuyle; cizgisi ve boyasi sehir resimleriyle ayni tezgahtan cikar.
//
//   npm i --no-save sharp fontkit
//   node scripts/fetch-terrain.mjs                    yukseklikler, bir kez
//   node --max-old-space-size=7000 scripts/generate-map.mjs [pafta ...]
//   ... --refresh                                     veriyi OpenStreetMap'ten yeniden alir
//
// Veri: (c) OpenStreetMap contributors, ODbL 1.0. Uygulama atfi haritanin ustunde gosterir.

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openSync } from 'fontkit';
import sharp from 'sharp';
import { toWorld } from '../src/utils/world.ts';
import { bench } from './prints/bench.mjs';
import { onCastle } from './prints/castle.mjs';
import { MAP_DAY, MAP_NIGHT } from './prints/inks.mjs';
import { clamp, random, smooth, tileNoise } from './prints/press.mjs';
import { circle, cut, poly } from './prints/shapes.ts';
import { height, slope } from './prints/terrain.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cacheDir = join(root, 'node_modules', '.cache', 'nisibis-osm');
const outDir = join(root, 'assets', 'images', 'maps');
const font = openSync(join(root, 'node_modules/@expo-google-fonts/alegreya-sans/700Bold/AlegreyaSans_700Bold.ttf'));

/**
 * Paftalar: [guney, bati, kuzey, dogu]. `mpp` metre/piksel, `u` bir cizim biriminin metresi.
 * `cut` paftayi kac parcaya boler: Android 2048 pikselden buyuk gorseli yarisina seyreltir.
 * `fade` kenarin alttaki paftaya karistigi pay, metre.
 */
const SHEETS = {
  region: { kind: 'region', box: [36.46, 40.42, 37.96, 41.74], mpp: 85, u: 130, fade: 9000 },
  'mardin-wide': { kind: 'wide', city: 'mardin', box: [37.218, 40.668, 37.365, 40.822], mpp: 8, u: 8, fade: 900 },
  'dara-wide': { kind: 'wide', city: 'mardin', box: [37.115, 40.875, 37.245, 41.017], mpp: 8, u: 8, fade: 900 },
  'kiziltepe-wide': { kind: 'wide', city: 'mardin', box: [37.13, 40.51, 37.26, 40.652], mpp: 8, u: 8, fade: 900 },
  'beyazsu-wide': { kind: 'wide', city: 'nusaybin', box: [37.161, 41.262, 37.291, 41.404], mpp: 8, u: 8, fade: 900 },
  'morevgin-wide': { kind: 'wide', city: 'nusaybin', box: [37.103, 41.337, 37.233, 41.479], mpp: 8, u: 8, fade: 900 },
  'kalecik-wide': { kind: 'wide', city: 'nusaybin', box: [37.086, 41.171, 37.216, 41.313], mpp: 8, u: 8, fade: 900 },
  'nusaybin-wide': { kind: 'wide', city: 'nusaybin', box: [37.022, 41.145, 37.137, 41.287], mpp: 6.6, u: 7, fade: 900 },
  mardin: { kind: 'detail', city: 'mardin', box: [37.3012, 40.7135, 37.3248, 40.7535], mpp: 1.3, u: 2, cut: [2, 1], fade: 130 },
  'mardin-old': { kind: 'detail', city: 'mardin', from: 'mardin', box: [37.3086, 40.7298, 37.3182, 40.749], mpp: 0.62, u: 2, cut: [2, 1], fade: 40 },
  nusaybin: { kind: 'detail', city: 'nusaybin', box: [37.0555, 41.1995, 37.0885, 41.232], mpp: 1.45, u: 2, cut: [1, 2], fade: 130 },
  'nusaybin-old': { kind: 'detail', city: 'nusaybin', from: 'nusaybin', box: [37.0643, 41.2096, 37.0727, 41.2204], mpp: 0.62, u: 2, fade: 40 },
  deyrulzafaran: { kind: 'detail', city: 'mardin', box: [37.2915, 40.7825, 37.3075, 40.8035], mpp: 1.25, u: 2, fade: 170 },
  dara: { kind: 'detail', city: 'mardin', box: [37.171, 40.9355, 37.187, 40.9565], mpp: 1.25, u: 2, fade: 170 },
  kiziltepe: { kind: 'detail', city: 'mardin', box: [37.1855, 40.5705, 37.2015, 40.5915], mpp: 1.25, u: 2, fade: 170 },
  beyazsu: { kind: 'detail', city: 'nusaybin', box: [37.2178, 41.3227, 37.2338, 41.3437], mpp: 1.25, u: 2, fade: 170 },
  girnavaz: { kind: 'detail', city: 'nusaybin', box: [37.0972, 41.2201, 37.1132, 41.2411], mpp: 1.25, u: 2, fade: 170 },
  kalecik: { kind: 'detail', city: 'nusaybin', box: [37.1422, 41.2318, 37.1582, 41.2528], mpp: 1.25, u: 2, fade: 170 },
  morevgin: { kind: 'detail', city: 'nusaybin', box: [37.1597, 41.3978, 37.1757, 41.4188], mpp: 1.25, u: 2, fade: 170 },
};

// --- Veri --------------------------------------------------------------------------------

const detail = (b) => `[out:json][timeout:180][bbox:${b.join(',')}];(way[highway];way[building];relation[building];way[waterway];way[natural~"water|wood|scrub|cliff|ridge|tree_row"];node[natural=tree];relation[natural=water];way[landuse];way[leisure~"park|garden|pitch"];way[railway];way[barrier~"wall|city_wall|retaining_wall"];way[historic];way[military];way[boundary=administrative][admin_level=2];);out geom;`;
const environs = (b) => `[out:json][timeout:180][bbox:${b.join(',')}];(way[highway~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential)$"];way[waterway~"river|stream|canal"];way[natural~"water|wood|scrub"];way[landuse];way[military];way[leisure~"park|garden"];way[railway=rail];way[boundary=administrative][admin_level=2];node[place~"town|village"];);out geom;`;
const coarse = (b) => `[out:json][timeout:240][bbox:${b.join(',')}];(way[highway~"^(motorway|trunk|primary|secondary)$"];way[waterway=river];way[natural=water];way[boundary=administrative][admin_level=2];way[railway=rail];node[place~"^(city|town)$"];);out geom;`;
const QUERY = { detail, wide: environs, region: coarse };

async function load(name, { kind, box: [s, w, n, e] }) {
  const file = join(cacheDir, `map-${name}.json`);
  if (!existsSync(file) || process.argv.includes('--refresh')) {
    // Kenardaki sekiller yarim kalmasin diye veri paftadan biraz genis alinir.
    const pad = kind === 'detail' ? 0.0015 : 0;
    const body = `data=${encodeURIComponent(QUERY[kind]([s - pad, w - pad, n + pad, e + pad]))}`;
    const headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'NisibisHeritageGuide/1.0 (map drawing)' };
    let res;
    // Sunucu yogunken 429 ya da 504 doner; biraz bekleyince verir.
    for (let attempt = 0; attempt < 6; attempt++) {
      res = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body, headers }).catch(() => null);
      if (res?.ok) break;
      await new Promise((ok) => setTimeout(ok, 15000 * (attempt + 1)));
    }
    if (!res?.ok) throw new Error(`${name}: Overpass ${res?.status}`);
    mkdirSync(cacheDir, { recursive: true });
    writeFileSync(file, await res.text());
    await new Promise((ok) => setTimeout(ok, 4000));
  }
  return JSON.parse(readFileSync(file, 'utf8')).elements;
}

// --- Geometri ----------------------------------------------------------------------------

const inside = ([x, y], ring) =>
  ring.reduce((hit, [xi, yi], i) => {
    const [xj, yj] = ring[(i || ring.length) - 1];
    return yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi ? !hit : hit;
  }, false);
const box = (ring) => ring.reduce(([a, b, c, d], [x, y]) => [Math.min(a, x), Math.min(b, y), Math.max(c, x), Math.max(d, y)], [Infinity, Infinity, -Infinity, -Infinity]);
const areaOf = (ring) => Math.abs(ring.reduce((s, [x, y], i) => { const [p, q] = ring[(i || ring.length) - 1]; return s + p * y - x * q; }, 0) / 2);
const trace = (pts) => `M${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}`;

/** Cokgenin icine, verilen yonde esit aralikli cizgiler. */
function furrows(ring, angle, gap, rnd) {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const turned = ring.map(([x, y]) => [x * c + y * s, -x * s + y * c]);
  const [, y0, , y1] = box(turned);
  const out = [];
  for (let y = y0 + gap * 0.6; y < y1; y += gap * (0.9 + rnd() * 0.2)) {
    const hits = [];
    turned.forEach(([xi, yi], i) => {
      const [xj, yj] = turned[(i || turned.length) - 1];
      if (yi > y !== yj > y) hits.push(((xj - xi) * (y - yi)) / (yj - yi) + xi);
    });
    hits.sort((a, b) => a - b);
    for (let i = 0; i + 1 < hits.length; i += 2) if (hits[i + 1] - hits[i] > gap) out.push([[hits[i] + gap * 0.3, y], [hits[i + 1] - gap * 0.3, y]]);
  }
  return out.map((l) => l.map(([x, y]) => [x * c - y * s, x * s + y * c]));
}

// --- Yazi ----------------------------------------------------------------------------------

function lettering(text, size, spacing = 0) {
  const k = size / font.unitsPerEm;
  const run = font.layout(text);
  let x = 0;
  const d = run.glyphs.map((glyph, i) => {
    const at = x + run.positions[i].xOffset * k;
    x += run.positions[i].xAdvance * k + spacing;
    return glyph.path.commands.map(({ command, args }) => ({ moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'z' })[command] + args.map((v, j) => (j % 2 ? -v * k : at + v * k).toFixed(2)).join(' ')).join('');
  }).join('');
  return { d, width: x - spacing };
}

/** Uc uca gelen parcalari tek yola baglar. */
function chained(runs) {
  const list = runs.map((r) => [...r]);
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.6;
  for (let i = 0; i < list.length; i++) for (let j = 0; j < list.length; j++) {
    if (i === j || !list[i] || !list[j]) continue;
    const [a, b] = [list[i], list[j]];
    const next = near(a.at(-1), b[0]) ? b : near(a.at(-1), b.at(-1)) ? [...b].reverse() : null;
    if (!next) continue;
    list[i] = [...a, ...next.slice(1)];
    list[j] = null;
    j = -1;
  }
  return list.filter(Boolean);
}

/** Yolun, yazinin sigdigi neredeyse duz parcalari; en duzunden baslayarak, birbirinden `apart` kadar uzak. */
function straightRuns(points, need, apart) {
  const found = [];
  for (let i = 0; i < points.length - 1; i++) {
    let length = 0;
    let bend = 0;
    const heading = Math.atan2(points[i + 1][1] - points[i][1], points[i + 1][0] - points[i][0]);
    for (let j = i; j < points.length - 1; j++) {
      const a = Math.atan2(points[j + 1][1] - points[j][1], points[j + 1][0] - points[j][0]);
      bend = Math.max(bend, Math.abs(Math.atan2(Math.sin(a - heading), Math.cos(a - heading))));
      if (bend > 0.3) break;
      length += Math.hypot(points[j + 1][0] - points[j][0], points[j + 1][1] - points[j][1]);
      if (length < need) continue;
      found.push({ from: points[i], to: points[j + 1], bend: bend + Math.max(0, length - need * 2) * 0.002 });
      break;
    }
  }
  const middle = ({ from, to }) => [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  return found.sort((a, b) => a.bend - b.bend).reduce((keep, run) => {
    const [x, y] = middle(run);
    return keep.some((q) => { const [a, b] = middle(q); return Math.hypot(a - x, b - y) < apart; }) ? keep : [...keep, run];
  }, []);
}

class Labels {
  boxes = [];
  out = [];
  constructor(c, frame) {
    Object.assign(this, { c, frame });
  }
  put(text, x, y, size, { angle = 0, spacing = 0, gap = 1, halo = 0.24 } = {}) {
    const { d, width } = lettering(text, size, spacing);
    const steps = Math.max(1, Math.ceil(width / size));
    const discs = Array.from({ length: steps + 1 }, (_, i) => {
      const t = (i / steps - 0.5) * width;
      return [x + Math.cos(angle) * t, y + Math.sin(angle) * t, size * 0.75 * gap];
    });
    const f = this.frame;
    if (discs.some(([a, b]) => a < f.x + size || b < f.y + size || a > f.x + f.width - size || b > f.y + f.height - size)) return false;
    if (discs.some(([a, b, r]) => this.boxes.some(([p, q, s]) => Math.hypot(a - p, b - q) < r + s))) return false;
    this.boxes.push(...discs);
    this.out.push(`<path transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${((angle * 180) / Math.PI).toFixed(2)}) translate(${(-width / 2).toFixed(2)} ${(size * 0.35).toFixed(2)})" d="${d}" fill="${this.c.word}" stroke="${this.c.halo}" stroke-width="${(size * halo).toFixed(2)}" stroke-linejoin="round" paint-order="stroke"/>`);
    return true;
  }
}

// --- Kaliplar ------------------------------------------------------------------------------

const PLATES = [
  ['yard', 0.2, 0.2], ['field', 0.5, 0.4], ['green', 0.5, 0.4], ['slopeTone', 0.5, 0.5], ['rock', -0.4, 0.5], ['stroke', 0, 0], ['water', 0.3, -0.3], ['hill', 0.4, 0.4], ['hill2', 0.4, 0.4],
  ['street', 0, 0], ['main', 0.2, 0.2], ['wall', 0.25, 0.2], ['wall2', 0.4, -0.3], ['wall3', -0.3, 0.3], ['tree', 0.3, 0.3], ['border', 0, 0],
].map(([m, x, y]) => [m, (s) => s.m === m, x, y]);
/** Siyah kalipta dolu duranlar; ince olanin murekkebi az tutar. */
const LINED = { wall: 0.5, wall2: 0.5, wall3: 0.5, tree: 0.42, water: 0.45, hill: 0.62, hill2: 0.62 };
const keyLine = (s) => (s.m === 'ink' ? ['#fff'] : LINED[s.m] && !s.line ? ['#000', '#fff', LINED[s.m]] : ['#000']);
const PRESS = { plates: PLATES, keyLine, tile: true, wobble: 0.55 };

const ROADS = {
  motorway: 13, trunk: 13, primary: 12, secondary: 11, tertiary: 9, unclassified: 6.6, residential: 6.2, living_street: 5.6,
  pedestrian: 5, road: 5, service: 3.8, footway: 2.6, path: 2, track: 2.6,
};
const MAIN = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary']);
const GREEN = ['grass', 'forest', 'orchard', 'cemetery', 'recreation_ground', 'village_green'];
const FIELD = ['farmland', 'meadow', 'vineyard', 'farmyard'];

/** Bir paftanin butun sekilleri, alttan uste. Olcu cizim birimidir. */
function shapesOf(elements, { kind, u }, frame) {
  const at = ({ lat, lon }) => { const p = toWorld({ latitude: lat, longitude: lon }); return [p.x / u, p.y / u]; };
  const lines = (el) => (el.type === 'relation' ? (el.members ?? []).filter((m) => m.geometry).map((m) => m.geometry) : el.geometry ? [el.geometry] : []).map((g) => g.filter(Boolean).map(at));
  const rnd = random(1385);
  const out = [];
  const add = (m, d, more) => d && out.push({ m, d, ...more });
  const [x0, y0, x1, y1] = [frame.x - 20, frame.y - 20, frame.x + frame.width + 20, frame.y + frame.height + 20];

  const military = elements.filter((el) => el.tags?.landuse === 'military' || el.tags?.military).flatMap(lines);
  const hidden = (pts) => pts.filter((p) => onCastle({ x: p[0] * u, y: p[1] * u }) || military.some((ring) => inside(p, ring))).length > pts.length * 0.4;

  const g = { yard: [], field: [], green: [], water: [], stream: [], roads: [], steps: [], passage: [], houses: [], faith: [], wall: [], rail: [], border: [], cliff: [], trees: [] };
  const names = new Map();
  const towns = [];
  for (const el of elements) {
    const t = el.tags ?? {};
    if (el.type === 'node') {
      if (t.natural === 'tree') g.trees.push(at(el));
      else if (t.place) towns.push({ name: t['name:tr'] ?? t.name, latin: !!t['name:tr'] || /^[\x20-\u024f]+$/.test(t.name ?? ''), kind: t.place, xy: at(el) });
      continue;
    }
    if (t.landuse === 'military' || t.military) continue;
    for (const pts of lines(el)) {
      if (pts.length < 2 || hidden(pts)) continue;
      if (t.building) (/mosque|church|monastery|cathedral/.test(t.building) || t.amenity === 'place_of_worship' ? g.faith : g.houses).push(pts);
      else if (t.highway) {
        if (t.highway === 'steps') g.steps.push(pts);
        const w = ROADS[t.highway];
        if (!w || t.area === 'yes') continue;
        if (t.tunnel || t.covered === 'yes') g.passage.push(pts);
        else g.roads.push({ pts, w, main: MAIN.has(t.highway) });
        if (t.name && !['service', 'footway', 'path', 'track'].includes(t.highway)) {
          const prior = names.get(t.name) ?? { rank: 0, runs: [] };
          prior.rank = Math.max(prior.rank, w);
          prior.runs.push(pts);
          names.set(t.name, prior);
        }
      } else if (t.waterway && t.waterway !== 'dam') g.stream.push([pts, t.waterway === 'river']);
      else if (t.natural === 'water') g.water.push(pts);
      else if (t.natural === 'cliff' || t.natural === 'ridge') g.cliff.push(pts);
      else if (t.natural === 'wood' || t.leisure || GREEN.includes(t.landuse)) g.green.push([pts, t.landuse === 'orchard']);
      else if (FIELD.includes(t.landuse)) g.field.push([pts, t.landuse === 'vineyard']);
      else if (t.landuse === 'residential') g.yard.push(pts);
      else if (t.barrier || t.historic === 'citywalls') g.wall.push(pts);
      else if (t.railway && ['rail', 'disused', 'abandoned'].includes(t.railway)) g.rail.push(pts);
      else if (t.boundary) g.border.push(pts);
    }
  }

  const tree = (x, y, r) => {
    const n = 7;
    const ring = Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283 + rnd() * 0.5; const k = r * (0.86 + rnd() * 0.24); return [x + Math.cos(a) * k, y + Math.sin(a) * k]; });
    let d = `M${ring[0][0].toFixed(2)} ${ring[0][1].toFixed(2)}`;
    for (let i = 1; i <= n; i++) { const [p, q] = ring[i % n]; const [a, b] = ring[i - 1]; const c = (Math.hypot(p - a, q - b) * 0.56).toFixed(2); d += `A${c} ${c} 0 0 1 ${p.toFixed(2)} ${q.toFixed(2)}`; }
    add('tree', `${d}z`);
    add('ink', cut([[x + r * 0.05, y + r * 0.55], [x + r * 0.5, y + r * 0.35], [x + r * 0.62, y - r * 0.1]], r * 0.3));
  };
  const all = (list) => list.map((p) => `${trace(p)}z`).join('');

  // 1. Toprak
  if (kind !== 'detail') add('yard', all(g.yard), { whole: true });
  add('field', all(g.field.map(([p]) => p)), { whole: true });
  add('green', all(g.green.map(([p]) => p)), { whole: true });
  for (const [ring, vines] of g.field) {
    const size = Math.sqrt(areaOf(ring));
    const angle = Math.atan2(ring[1][1] - ring[0][1], ring[1][0] - ring[0][0]) + (rnd() < 0.5 ? 0 : 1.57);
    add('ink', furrows(ring, angle, vines ? 3.2 : clamp(size / 12, 3.6, 7), rnd).map(([a, b]) => cut([a, [(a[0] + b[0]) / 2 + rnd() - 0.5, (a[1] + b[1]) / 2 + rnd() - 0.5], b], 0.45)).join(''));
  }

  // 2. Yamac: kayalikta sik ve koyu, sehrin yamacinda seyrek ve soluk, duzlukte hic yok.
  if (kind === 'region') hills(add, rnd, [x0, y0, x1, y1], u);
  else {
    const step = 5.4;
    const strokes = { ink: [], stroke: [] };
    const rocks = [];
    const tone = [];
    for (let y = y0; y < y1; y += step) for (let x = x0; x < x1; x += step) {
      const px = x + (rnd() - 0.5) * step * 0.9;
      const py = y + (rnd() - 0.5) * step * 0.9;
      const { steep, dx, dy } = slope(px * u, py * u, kind === 'detail' ? 16 : 60);
      if (steep < 0.19 || military.some((r) => inside([px, py], r))) continue;
      if (steep > 0.52) rocks.push(poly(Array.from({ length: 6 }, (_, i) => { const a = i * 1.047 + rnd() * 0.6; const r = step * (0.62 + rnd() * 0.42); return [px + Math.cos(a) * r, py + Math.sin(a) * r]; })));
      else if (steep > 0.3 && rnd() < 0.5) tone.push(circle(px, py, step * 0.8));
      const rocky = steep > 0.46;
      if (rnd() > (rocky ? 0.35 : 0.12) + steep * 1.3) continue;
      const l = step * (0.5 + Math.min(1, steep * 1.5) * 0.85);
      const bend = (rnd() - 0.5) * 0.5;
      strokes[rocky ? 'ink' : 'stroke'].push(cut([[px, py], [px + dx * l * 0.5 - dy * bend, py + dy * l * 0.5 + dx * bend], [px + dx * l, py + dy * l]], 0.42 + Math.min(1.15, steep * 1.25)));
    }
    add('slopeTone', tone.join(''), { whole: true });
    add('rock', rocks.join(''), { whole: true });
    for (const m of ['stroke', 'ink']) add(m, strokes[m].join(''), { whole: true });
  }
  for (const pts of g.cliff) {
    add('ink', trace(pts), { line: 0.9 });
    pts.slice(1).forEach(([bx, by], i) => {
      const [ax, ay] = pts[i];
      const l = Math.hypot(bx - ax, by - ay);
      for (let t = 1; t < l; t += 2.2) {
        const [px, py] = [ax + ((bx - ax) * t) / l, ay + ((by - ay) * t) / l];
        const reach = 2 + rnd() * 2.6;
        add('ink', cut([[px, py], [px - ((by - ay) / l) * reach * 0.5, py + ((bx - ax) / l) * reach * 0.5], [px - ((by - ay) / l) * reach, py + ((bx - ax) / l) * reach]], 0.8));
      }
    });
  }

  // 3. Su
  const thin = kind === 'detail' ? 1 : kind === 'wide' ? 0.55 : 0.62;
  for (const [pts, river] of g.stream) {
    if (river) { add('ink', trace(pts), { line: (kind === 'detail' ? 8.6 : 3.2) * thin }); add('water', trace(pts), { line: (kind === 'detail' ? 7.6 : 2.3) * thin }); }
    else add('water', trace(pts), { line: (kind === 'detail' ? 1.6 : 1) * thin });
  }
  add('water', all(g.water), { whole: true });

  // 4. Yollar
  const k = kind === 'detail' ? 1 / u : kind === 'wide' ? 0.19 : 0.17;
  const roads = [...g.roads].sort((a, b) => a.w - b.w);
  for (const r of roads) if (r.main) add('ink', trace(r.pts), { line: r.w * k + (kind === 'detail' ? 0.9 : 1.3) });
  for (const r of roads) add(r.main ? 'main' : 'street', trace(r.pts), { line: Math.max(kind === 'detail' ? 0.9 : 0.55, r.w * k) });
  for (const pts of g.steps) { add('street', trace(pts), { line: 2.4 }); add('ink', trace(pts), { line: 1.9, dash: '0.5 1', cap: 'butt' }); }

  // 5. Evler: gun isigi sol ustten gelir, alt ve sag kenar kalin kalir.
  if (kind === 'detail') {
    const tones = ['wall', 'wall', 'wall2', 'wall3', 'wall2'];
    const sorted = [...g.houses.map((p) => [p, tones[Math.floor(rnd() * tones.length)]]), ...g.faith.map((p) => [p, 'wall3'])];
    add('ink', all(sorted.map(([p]) => p.map(([x, y]) => [x + 0.42, y + 0.52]))));
    for (const m of ['wall', 'wall2', 'wall3']) add(m, all(sorted.filter(([, tone]) => tone === m).map(([p]) => p)));
  }
  // Evin altindan gecen yol: abbara.
  for (const pts of g.passage) add('ink', trace(pts), { line: 0.8, dash: '1.4 1.4' });
  for (const pts of g.wall) add('ink', trace(pts), { line: 0.55 });

  // 6. Agaclar
  const spots = [];
  if (kind !== 'region') for (const [ring, orchard] of g.green) {
    const [a, b, c, d] = box(ring);
    const gap = (kind === 'detail' ? 5.2 : 4.4) * (orchard ? 0.86 : 1);
    for (let y = b; y < d; y += gap) for (let x = a; x < c; x += gap) {
      if (!orchard && rnd() < 0.42) continue;
      const loose = orchard ? 0.7 : gap;
      const p = [x + (rnd() - 0.5) * loose, y + (rnd() - 0.5) * loose];
      if (p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1 && inside(p, ring)) spots.push([...p, (orchard ? 1.25 : 1.5) + rnd() * 0.75]);
    }
  }
  for (const [x, y] of g.trees) spots.push([x, y, 1.7]);
  const wayside = roads.filter((r) => r.main).map((r) => [r.pts, box(r.pts)]);
  const nearRoad = ([x, y]) => wayside.some(([pts, [a0, b0, c0, d0]]) => x > a0 - 5 && x < c0 + 5 && y > b0 - 5 && y < d0 + 5 && pts.some(([p, q], i) => {
    if (!i) return false;
    const [a, b] = pts[i - 1];
    const t = clamp(((x - a) * (p - a) + (y - b) * (q - b)) / ((p - a) ** 2 + (q - b) ** 2 || 1), 0, 1);
    return Math.hypot(x - a - (p - a) * t, y - b - (q - b) * t) < 4.4;
  }));
  const homes = kind === 'detail' ? g.houses.map((h) => [h, box(h)]) : [];
  const inHouse = (p) => homes.some(([h, [a, b, c, d]]) => p[0] > a - 1 && p[0] < c + 1 && p[1] > b - 1 && p[1] < d + 1 && inside(p, h));
  spots.sort((a, b) => a[1] - b[1]).forEach(([x, y, r]) => { if (!nearRoad([x, y]) && !inHouse([x, y])) tree(x, y, r); });

  // 7. Demiryolu ve sinir
  for (const pts of g.rail) add('ink', trace(pts), { line: kind === 'detail' ? 1.1 : 0.6, dash: kind === 'detail' ? '3 1.6' : '2.4 1.4', cap: 'butt' });
  for (const pts of g.border) add('border', trace(pts), { line: kind === 'detail' ? 1.3 : 0.95, dash: '5 3.4' });
  return { shapes: out, names, towns, houses: g.houses.length };
}

/**
 * Yore paftasinda daglar eski haritalardaki gibi yandan cizilir. Yerleri ve boylari gercek engebeden
 * gelir; siralanmis durmasin diye rastgele serpilir, engebe arttikca siklasip birbirine yaslanirlar.
 */
function hills(add, rnd, [x0, y0, x1, y1], u) {
  const list = [];
  const relief = (x, y) => {
    const around = Array.from({ length: 9 }, (_, i) => height((x + ((i % 3) - 1) * 16) * u, (y + (Math.floor(i / 3) - 1) * 16) * u));
    return Math.max(...around) - Math.min(...around);
  };
  for (let i = 0; i < 2600; i++) {
    const [x, y] = [x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0)];
    const rise = relief(x, y);
    if (rise < 105 || rnd() > (rise - 70) / 260) continue;
    const s = clamp((rise / 21) * (0.55 + rnd() ** 1.6 * 1.05), 4.4, 21);
    if (list.some((q) => Math.hypot((q[0] - x) * 0.8, (q[1] - y) * 1.7) < (q[2] + s) * 0.56)) continue;
    list.push([x, y, s]);
  }
  const f = (v) => v.toFixed(1);
  // Otlar yer yer kumelenir, arasi bos kalir.
  const tufts = [];
  for (let i = 0; i < ((x1 - x0) * (y1 - y0)) / 7200; i++) {
    const [cx, cy, reach] = [x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), 9 + rnd() * 26];
    for (let j = 0; j < 2 + rnd() ** 2 * 11; j++) tufts.push([cx + (rnd() + rnd() - 1) * reach, cy + (rnd() + rnd() - 1) * reach * 0.55]);
  }
  for (const [x, y] of tufts) {
    if (list.some(([p, q, s]) => Math.abs(p - x) < s + 5 && y > q - s - 5 && y < q + 6)) continue;
    for (const d of [-1.5, 0, 1.5]) add('ink', cut([[x + d * 0.5, y], [x + d * 0.9, y - 1.5], [x + d * 1.5, y - 3 + Math.abs(d) * 0.5]], 0.62));
  }
  /** Tek tepe: dogu yamaci taranir. */
  const peak = (x, y, s, h, lean, tone) => {
    add(tone, `M${f(x - s)} ${f(y)}C${f(x - s * 0.62)} ${f(y - h * 0.42)} ${f(x - s * 0.36 + lean)} ${f(y - h)} ${f(x + lean)} ${f(y - h)}C${f(x + s * 0.34 + lean)} ${f(y - h)} ${f(x + s * 0.5)} ${f(y - h * 0.36)} ${f(x + s)} ${f(y)}z`);
    const n = Math.max(2, Math.round(s / 3.4));
    for (let i = 0; i < n; i++) {
      const t = 0.12 + (i / n) * 0.8 + rnd() * 0.05;
      const [sx, sy] = [x + lean * (1 - t) + s * t * 0.82, y - h * (1 - t) * 0.94];
      const l = h * (0.42 - t * 0.2) * (0.8 + rnd() * 0.5);
      add('ink', cut([[sx, sy], [sx - s * 0.05, sy + l * 0.5], [sx + s * 0.04, sy + l]], 0.85));
    }
  };
  for (const [x, y, s] of list.sort((a, b) => a[1] - b[1])) {
    const h = s * (0.62 + rnd() * 0.5);
    const lean = (rnd() - 0.5) * s * 0.42;
    const tone = rnd() < 0.5 ? 'hill' : 'hill2';
    // Buyuklerin bir kismi iki doruklu bir sirttir.
    if (s > 11 && rnd() < 0.45) {
      const side = rnd() < 0.5 ? -1 : 1;
      peak(x + side * s * 0.72, y - s * 0.1, s * 0.66, h * (0.62 + rnd() * 0.2), -lean, tone);
    }
    peak(x, y, s, h, lean, tone);
  }
}

// --- Baski ------------------------------------------------------------------------------------

mkdirSync(outDir, { recursive: true });
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (!only.length) for (const f of readdirSync(outDir)) rmSync(join(outDir, f));

/** Ayni sokagin adi iki paftada birden yazilmasin: ayrintili paftanin yeri ustekinde bos kalir. */
const inner = (id, u) => Object.values(SHEETS).filter((q) => q.from === id).map(({ box: [s, w, n, e] }) => {
  const [a, b] = [toWorld({ latitude: n, longitude: w }), toWorld({ latitude: s, longitude: e })];
  return [a.x / u, a.y / u, b.x / u, b.y / u];
});

const sheets = [];
for (const [id, sheet] of Object.entries(SHEETS)) {
  const { kind, city = null, mpp, u, cut: [cols, rows] = [1, 1], fade } = sheet;
  const [s, w, n, e] = sheet.box;
  const nw = toWorld({ latitude: n, longitude: w });
  const se = toWorld({ latitude: s, longitude: e });
  const width = Math.round((se.x - nw.x) / mpp / cols) * cols;
  const tall = Math.round((se.y - nw.y) / mpp / rows) * rows;
  const frame = { x: nw.x / u, y: nw.y / u, width: (se.x - nw.x) / u, height: (se.y - nw.y) / u };
  const tiles = Array.from({ length: cols * rows }, (_, i) => ({ id: cols * rows > 1 ? `${id}-${i + 1}` : id, col: i % cols, row: Math.floor(i / cols) }));
  for (const t of tiles) sheets.push({ id: t.id, kind, city, x: nw.x + ((se.x - nw.x) * t.col) / cols, y: nw.y + ((se.y - nw.y) * t.row) / rows, w: (se.x - nw.x) / cols, h: (se.y - nw.y) / rows, px: [width / cols, tall / rows], names: kind === 'detail' });
  if (only.length && !only.includes(id)) continue;
  if (Math.max(width / cols, tall / rows) > 2048) throw new Error(`${id}: ${width / cols}x${tall / rows}, 2048 pikseli geciyor`);

  const started = Date.now();
  const elements = await load(sheet.from ?? id, sheet.from ? SHEETS[sheet.from] : sheet);
  const { shapes, names, towns, houses } = shapesOf(elements, sheet, frame);
  // Ince cizgiler temiz kalsin diye buyuk basilip kucultulur.
  const table = bench(frame, (u / mpp) * 1.6, PRESS);
  const plan = await table.plan(shapes, 'day', true, { ground: true });
  let bytes = 0;
  for (const [mode, inks] of [['day', MAP_DAY], ['night', MAP_NIGHT]]) {
    const labels = new Labels(inks, frame);
    if (kind === 'wide') for (const t of towns) labels.put(t.name, t.xy[0], t.xy[1], 24, { spacing: 0.5, gap: 1.4 });
    if (kind === 'detail') for (const [name, { rank, runs }] of [...names].sort((a, b) => (b[0] === '1. Cadde') - (a[0] === '1. Cadde') || b[1].rank - a[1].rank)) {
      const size = rank >= 9 ? 6.6 : 5.4;
      const need = lettering(name, size, 0.14).width * 1.08;
      const covered = inner(id, u);
      const apart = name === '1. Cadde' ? 120 : 260;
      const found = chained(runs).flatMap((r) => straightRuns(r, need, apart)).filter(({ from, to }) => { const [x, y] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]; return !covered.some(([a, b, c, d]) => x > a - 30 && x < c + 30 && y > b - 12 && y < d + 12); });
      const placed = [];
      for (const { from, to } of found) {
        const [x, y] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
        if (placed.length >= (rank >= 9 ? 6 : 1) || placed.some(([a, b]) => Math.hypot(a - x, b - y) < apart)) continue;
        let angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
        if (Math.abs(angle) > Math.PI / 2) angle -= Math.sign(angle) * Math.PI;
        if (labels.put(name, x, y, size, { angle, spacing: 0.14, halo: 0.34 })) placed.push([x, y]);
      }
    }
    const px = table.compose(plan, inks, { frame: false });
    const words = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${tall}" viewBox="${frame.x} ${frame.y} ${frame.width} ${frame.height}">${labels.out.join('')}</svg>`);
    const small = await sharp(px, { raw: { width: table.W, height: table.H, channels: 3 }, limitInputPixels: false }).resize(width, tall, { fit: 'fill' }).png().toBuffer();
    const printed = await sharp(small, { limitInputPixels: false }).composite(kind === 'detail' ? [] : [{ input: words }]).removeAlpha().raw().toBuffer();
    // Kenar alttaki paftaya duz bir cizgiyle degil, puruzlenerek karisir.
    const soft = tileNoise(nw.x / mpp, nw.y / mpp, width, tall, Math.max(8, fade / mpp / 3.2), 31);
    const fine = tileNoise(nw.x / mpp, nw.y / mpp, width, tall, 5, 32);
    const rgba = Buffer.alloc(width * tall * 4);
    for (let y = 0, i = 0; y < tall; y++) for (let x = 0; x < width; x++, i++) {
      for (let c = 0; c < 3; c++) rgba[i * 4 + c] = printed[i * 3 + c];
      const edge = fade ? (Math.min(x, y, width - 1 - x, tall - 1 - y) * mpp) / fade : 1;
      rgba[i * 4 + 3] = edge >= 1 ? 255 : edge < 0.02 ? 0 : 255 * smooth(clamp(edge * 1.5 - 0.25 + soft[i] * 0.3 + fine[i] * 0.09 * (1 - edge), 0, 1));
    }
    for (const t of tiles) {
      const [tw, th] = [width / cols, tall / rows];
      const image = sharp(rgba, { raw: { width, height: tall, channels: 4 } }).extract({ left: t.col * tw, top: t.row * th, width: tw, height: th });
      const file = join(outDir, `${t.id}-${mode}@3x.webp`);
      await (fade ? image : image.removeAlpha()).webp({ quality: 58, alphaQuality: 70, effort: 6, smartSubsample: true }).toFile(file);
      bytes += statSync(file).size;
      if (kind !== 'detail') continue;
      const nameFile = join(outDir, `${t.id}-names-${mode}@3x.webp`);
      await sharp(await sharp(words).extract({ left: t.col * tw, top: t.row * th, width: tw, height: th }).png().toBuffer()).webp({ quality: 40, alphaQuality: 60, effort: 6 }).toFile(nameFile);
      bytes += statSync(nameFile).size;
    }
  }
  console.log(id.padEnd(16), `${width}x${tall}`, `${houses} ev`, `${(bytes / 1024).toFixed(0)} KB`, `${((Date.now() - started) / 1000).toFixed(0)}s`);
}

const path = '../../assets/images/maps';
const r1 = (v) => Math.round(v * 10) / 10;
writeFileSync(
  join(root, 'src', 'art', 'sheets.ts'),
  `// scripts/generate-map.mjs uretir; elle duzenlenmez. Veri: © OpenStreetMap contributors (ODbL).
import type { ImageRequireSource } from 'react-native';
import type { CityId } from '@/types';

export interface MapSheet {
  id: string;
  /** Yöre, şehrin çevresi ya da sokak sokak ayrıntı. */
  kind: 'region' | 'wide' | 'detail';
  city: CityId | null;
  /** Düzlemdeki yeri, metre (src/utils/world.ts). */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Görselin piksel boyu. */
  px: [number, number];
  day: ImageRequireSource;
  night: ImageRequireSource;
  /** Sokak adları; yaklaşınca belirir. */
  names?: { day: ImageRequireSource; night: ImageRequireSource };
}

/** Alttan üste. */
export const MAP_SHEETS: MapSheet[] = [
${sheets.map((q) => `  { id: '${q.id}', kind: '${q.kind}', city: ${q.city ? `'${q.city}'` : 'null'}, x: ${r1(q.x)}, y: ${r1(q.y)}, w: ${r1(q.w)}, h: ${r1(q.h)}, px: [${q.px.join(', ')}], day: require('${path}/${q.id}-day.webp'), night: require('${path}/${q.id}-night.webp')${q.names ? `, names: { day: require('${path}/${q.id}-names-day.webp'), night: require('${path}/${q.id}-names-night.webp') }` : ''} },`).join('\n')}
];
`,
);
console.log(`${readdirSync(outDir).length} dosya, ${(readdirSync(outDir).reduce((a, f) => a + statSync(join(outDir, f)).size, 0) / 1e6).toFixed(1)} MB`);
