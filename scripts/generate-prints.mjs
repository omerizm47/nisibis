// Iki sehrin resmini basar. Teknik Mardin'in Suryani basmacilarindan: once tahta kalibin
// siyah cizgisi basilir, renkler sonra elle surulur. Uygulamada da boyledir: gezilmemis
// durak yalnizca cizgidir, gezilince boyanir; gece ise isigi yanar.
//
//   npm i --no-save sharp
//   node scripts/generate-prints.mjs
//
// Node 22.18+ gerekir (TypeScript dosyalari dogrudan okunur).

import { mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { girnavazScene } from './prints/girnavaz.ts';
import { mardinScene } from './prints/mardin.ts';
import { nusaybinScene } from './prints/nusaybin.ts';
import { bench } from './prints/bench.mjs';
import { INKS, LIT } from './prints/inks.mjs';
import { CITY } from './prints/plates.mjs';
import { hex } from './prints/press.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'assets', 'images', 'prints');

/** Cikti cozunurlugu: cizim birimi basina piksel. */
const OUT = 2.9;

// --- Gok ---------------------------------------------------------------------------------

/** Kuzeye bakiyoruz: Buyukayi, Kucukayi ve Kralice gercek yerlerindedir. [sa, derece, parlaklik] */
const NORTH = [
  [2.53, 89.26, 3.1], [11.06, 61.75, 2.6], [11.03, 56.38, 2.2], [11.9, 53.69, 2.2], [12.26, 57.03, 1.7], [12.9, 55.96, 2.6], [13.4, 54.93, 2.5],
  [13.79, 49.31, 2.6], [0.15, 59.15, 2.2], [0.68, 56.54, 2.3], [0.95, 60.72, 2.4], [1.43, 60.24, 2.1], [1.91, 63.67, 1.7],
  [14.85, 74.16, 2.2], [15.35, 71.83, 1.7], [17.54, 86.59, 1.3], [16.77, 82.04, 1.3], [15.73, 77.79, 1.3],
];
/** Kalemle acilmis dort kollu yildiz. */
const cutStar = (x, y, r) => `M${x} ${y - r}L${x + r * 0.26} ${y - r * 0.26}L${x + r} ${y}L${x + r * 0.26} ${y + r * 0.26}L${x} ${y + r}L${x - r * 0.26} ${y + r * 0.26}L${x - r} ${y}L${x - r * 0.26} ${y - r * 0.26}z`;

/** `pole`: Kutup Yildizi'nin yeri ve gok derecesi basina birim. */
function starPaths({ pole: [px, py, s] }, width, top) {
  const named = NORTH.map(([ra, dec, m]) => {
    const a = ((380.9 - ra * 15) * Math.PI) / 180;
    return cutStar(px + (90 - dec) * s * Math.cos(a), py - (90 - dec) * s * Math.sin(a), m * 1.25);
  });
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const deep = 236 - top;
  const faint = Array.from({ length: Math.round((width * deep) / 1700) }, () => {
    const x = rnd() * width;
    const y = top + rnd() ** 1.35 * deep;
    const r = 0.45 + rnd() ** 3 * 0.8;
    return `M${x - r} ${y}L${x} ${y - r}L${x + r} ${y}L${x} ${y + r}z`;
  });
  return [...named, ...faint].join('');
}

/** Sehrin tahtasi. */
const table = (width, height, top, U) => bench({ y: top, width, height: height - top }, U, CITY);

const webp = { quality: 78, effort: 6, smartSubsample: true };

/** `top`: baskinin basladigi yer. Gogun ustune sehrin adi yazilir; kale de minare de onun altinda kalmali. */
async function printCity(name, scene, { top, ...sky }) {
  const shapes = scene.layers.flatMap((l) => l.shapes);
  const press = table(scene.width, scene.height, top, 4);
  const { W, H, N, U } = press;
  const stars = starPaths(sky, scene.width, top);
  const line = await press.plan(shapes, 'day', false);
  const paint = await press.plan(shapes, 'day', true);
  const dark = await press.plan(shapes, 'night', true, { stars });

  const width = Math.round(scene.width * OUT);
  const height = Math.round((scene.height - top) * OUT);
  const half = Math.round(width / 2);
  for (const [phase, inks] of Object.entries(INKS)) {
    const px = press.compose(phase === 'day' || phase === 'gold' ? line : dark, inks);
    const image = await sharp(px, { raw: { width: W, height: H, channels: 3 }, limitInputPixels: false }).resize(width, height, { fit: 'fill' }).png().toBuffer();
    for (const [i, left, w] of [[1, 0, half], [2, half, width - half]]) {
      await sharp(image).extract({ left, top: 0, width: w, height }).webp(webp).toFile(join(outDir, `${name}-${phase}-${i}@3x.webp`));
    }
  }

  // Durak durak parcalar: gunduz boyasi, gun batimi boyasi, gece isigi.
  const lit = press.compose(dark, LIT, { frame: false });
  const openings = await press.only(dark.list, (s) => (s.m === 'window' || s.m === 'void') && !!s.stop, 0.16, 0.12, 0.12);
  const glow = hex(LIT.glow);
  for (let i = 0; i < N; i++) if (openings[i]) for (let k = 0; k < 3; k++) lit[i * 3 + k] += (glow[k] - lit[i * 3 + k]) * (openings[i] / 255);
  const sets = [
    ['day', press.compose(paint, INKS.day, { frame: false }), paint.list, 1.4],
    ['gold', press.compose(paint, INKS.gold, { frame: false }), paint.list, 1.4],
    ['light', lit, dark.list, 0],
  ];
  const pieces = {};
  for (const id of Object.keys(scene.stops)) {
    for (const [set, px, list, pen] of sets) {
      const own = await press.only(list, (s) => s.stop === id && (s.landmark || set === 'light'), 0.2, 0.08, 0.14, pen);
      let [x0, y0, x1, y1] = [W, H, 0, 0];
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (own[i] > 12) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const box = { left: Math.max(0, x0 - 4), top: Math.max(0, y0 - 4) };
      box.width = Math.min(W - box.left, x1 + 5 - box.left);
      box.height = Math.min(H - box.top, y1 + 5 - box.top);
      const cut = Buffer.alloc(box.width * box.height * 4);
      for (let y = 0; y < box.height; y++) for (let x = 0; x < box.width; x++) {
        const i = (y + box.top) * W + x + box.left;
        const o = (y * box.width + x) * 4;
        cut[o] = px[i * 3]; cut[o + 1] = px[i * 3 + 1]; cut[o + 2] = px[i * 3 + 2]; cut[o + 3] = own[i];
      }
      await sharp(cut, { raw: { width: box.width, height: box.height, channels: 4 } }).resize({ width: Math.max(1, Math.round((box.width / U) * OUT)) })
        .webp({ quality: 76, alphaQuality: 80, effort: 6 }).toFile(join(outDir, `${set}-${id}@3x.webp`));
      (pieces[id] ??= {})[set] = [box.left / U, box.top / U, box.width / U, box.height / U];
    }
  }

  const stops = Object.entries(scene.stops).sort(([, a], [, b]) => a.x - b.x || b.y - a.y);
  return { width: scene.width, height: scene.height - top, split: half / width, stops: stops.map(([id, p]) => [id, { x: p.x, y: p.y - top }]), pieces };
}

/** Ozgurce kullanilabilen fotografi bulunmayan yerin sayfasindaki resim. Kenari kalibin kenari gibidir. */
async function printPlace(file, { width, height, shapes }) {
  const press = table(width, height, 0, 4);
  const px = press.compose(await press.plan(shapes, 'day', true), INKS.day);
  await sharp(px, { raw: { width: press.W, height: press.H, channels: 3 } }).resize(1280).jpeg({ quality: 82, mozjpeg: true }).toFile(join(root, 'assets', 'images', 'places', file));
}
await printPlace('nusaybin/girnavaz.jpg', girnavazScene());

mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) rmSync(join(outDir, f));
const cities = {
  mardin: await printCity('mardin', mardinScene(), { top: 0, pole: [330, 62, 4.4] }),
  nusaybin: await printCity('nusaybin', nusaybinScene(), { top: -30, pole: [486, 56, 4.4] }),
};

const path = '../../assets/images/prints';
const n = (v) => Math.round(v * 10) / 10;
const cityEntry = ([id, c]) => `  ${id}: {
    width: ${c.width},
    height: ${c.height},
    split: ${n(c.split * 100) / 100},
    phases: {
${Object.keys(INKS).map((p) => `      ${p}: [require('${path}/${id}-${p}-1.webp'), require('${path}/${id}-${p}-2.webp')],`).join('\n')}
    },
    stops: [
${c.stops.map(([s, p]) => `      {
        id: '${s}', x: ${n(p.x)}, y: ${n(p.y)},
${Object.entries(c.pieces[s]).map(([set, b]) => `        ${set}: { box: [${b.map(n).join(', ')}], source: require('${path}/${set}-${s}.webp') },`).join('\n')}
      },`).join('\n')}
    ],
  },`;
writeFileSync(
  join(root, 'src', 'art', 'prints.ts'),
  `// scripts/generate-prints.mjs uretir; elle duzenlenmez.
import type { ImageRequireSource } from 'react-native';
import type { CityId } from '@/types';

export type Phase = ${Object.keys(INKS).map((p) => `'${p}'`).join(' | ')};

export interface Piece {
  /** Baskıdaki yeri: [x, y, en, boy]. */
  box: [number, number, number, number];
  source: ImageRequireSource;
}

export interface PrintedStop {
  id: string;
  /** Rota çizgisinin geçtiği yer. */
  x: number;
  y: number;
  /** Gezilen durağın baskının üstüne konan parçası: gündüz ve gün batımı boyası, gece ışığı. */
  day: Piece;
  gold: Piece;
  light: Piece;
}

export interface CityPrint {
  width: number;
  height: number;
  /** Baskı iki parçadır; soldakinin payı. */
  split: number;
  phases: Record<Phase, [ImageRequireSource, ImageRequireSource]>;
  /** Batıdan doğuya. */
  stops: PrintedStop[];
}

export const PRINTS: Record<CityId, CityPrint> = {
${Object.entries(cities).map(cityEntry).join('\n')}
};
`,
);
const files = readdirSync(outDir);
console.log(`${files.length} parca, ${(files.reduce((a, f) => a + statSync(join(outDir, f)).size, 0) / 1e6).toFixed(1)} MB`);
