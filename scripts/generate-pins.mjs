// Haritada duran resimleri ve adlarini basar: her yer kendi yapisi, kagittan kesilmis gibi. Adlar uc dilde
// ayri gorsellerdir.
//
//   npm i --no-save sharp fontkit
//   node scripts/generate-pins.mjs

import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openSync } from 'fontkit';
import { CITY_NAMES } from '../src/brand/cityNames.ts';
import sharp from 'sharp';
import { bench } from './prints/bench.mjs';
import { INKS, LIT, MAP_DAY, MAP_NIGHT } from './prints/inks.mjs';
import { PINS } from './prints/pins.ts';
import { CITY } from './prints/plates.mjs';
import { hex } from './prints/press.mjs';
import { Row } from './prints/shapes.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'assets', 'images', 'pins');
const latin = openSync(join(root, 'node_modules/@expo-google-fonts/alegreya-sans/800ExtraBold/AlegreyaSans_800ExtraBold.ttf'));
const arabic = openSync(join(root, 'node_modules/@expo-google-fonts/amiri/700Bold/Amiri_700Bold.ttf'));

/**
 * Haritadaki kisa adlar, satir satir. `far`: yorenin butunu gorunurken resmin gercek noktasindan ne
 * kadar acikta duracagi. Sehrin icindeki paylari scripts/arrange-pins.mjs bulur.
 */
const NAMES = {
  'mardin-ulu-camii': { tr: ['Ulu Cami'], en: ['Great', 'Mosque'], ar: ['الجامع', 'الكبير'] },
  'zinciriye-medresesi': { tr: ['Zinciriye'], en: ['Zinciriye', 'Madrasa'], ar: ['المدرسة', 'الزنجيرية'] },
  'kasimiye-medresesi': { tr: ['Kasımiye'], en: ['Kasımiye', 'Madrasa'], ar: ['المدرسة', 'القاسمية'], far: [-80, -4] },
  'mardin-muzesi': { tr: ['Mardin', 'Müzesi'], en: ['Mardin', 'Museum'], ar: ['متحف', 'ماردين'] },
  'sakip-sabanci-kent-muzesi': { tr: ['Kent', 'Müzesi'], en: ['City', 'Museum'], ar: ['متحف', 'المدينة'] },
  'mardin-kalesi': { tr: ['Kale'], en: ['Castle'], ar: ['القلعة'], under: { tr: ['girilmez'], en: ['no entry'], ar: ['الدخول ممنوع'] }, warn: true },
  'kirklar-kilisesi': { tr: ['Kırklar', 'Kilisesi'], en: ['Church of', 'the Forty'], ar: ['كنيسة', 'الأربعين'] },
  'sehidiye-medresesi': { tr: ['Şehidiye'], en: ['Şehidiye'], ar: ['الشهيدية'] },
  'latifiye-camii': { tr: ['Latifiye', 'Camii'], en: ['Latifiye', 'Mosque'], ar: ['جامع', 'اللطيفية'] },
  'revakli-carsi': { tr: ['Revaklı', 'Çarşı'], en: ['Arcaded', 'Bazaar'], ar: ['سوق', 'الأروقة'] },
  abbaralar: { tr: ['Abbaralar'], en: ['Covered', 'Passages'], ar: ['العبّارات'] },
  'cumhuriyet-meydani': { tr: ['Cumhuriyet', 'Meydanı'], en: ['Republic', 'Square'], ar: ['ساحة', 'الجمهورية'] },
  'deyrulzafaran-manastiri': { tr: ['Deyrulzafaran'], en: ['Deyrulzafaran', 'Monastery'], ar: ['دير', 'الزعفران'], far: [75, -16] },
  'dara-antik-kenti': { tr: ['Dara'], en: ['Dara'], ar: ['دارا'] },
  'kiziltepe-ulu-camii': { tr: ['Kızıltepe', 'Ulu Camii'], en: ['Kızıltepe', 'Mosque'], ar: ['جامع', 'قزل تبه'], far: [-8, 14] },

  'mor-yakup-kilisesi': { tr: ['Mor Yakup'], en: ['Mor Yakup', 'Church'], ar: ['كنيسة', 'مار يعقوب'] },
  'zeynel-abidin-camii': { tr: ['Zeynel Abidin'], en: ['Zeynel Abidin', 'Mosque'], ar: ['جامع زين', 'العابدين'] },
  'barsi-parki': { tr: ['Barış Parkı'], en: ['Peace Park'], ar: ['حديقة', 'السلام'] },
  'cagcag-deresi': { tr: ['Çağ Çağ', 'Deresi'], en: ['Çağ Çağ', 'River'], ar: ['نهر', 'جغجغ'] },
  'kultur-inanc-parki': { tr: ['Kültür İnanç', 'Parkı'], en: ['Culture and', 'Faith Park'], ar: ['حديقة الثقافة', 'والإيمان'] },
  'kacakcilar-carsisi': { tr: ['Kaçakçılar', 'Çarşısı'], en: ['Smugglers’', 'Bazaar'], ar: ['سوق', 'المهربين'] },
  'guzel-ticaret': { tr: ['Güzel', 'Züccaciye'], en: ['Güzel', 'Züccaciye'], ar: ['Güzel', 'Züccaciye'] },
  beyazsu: { tr: ['Beyazsu'], en: ['Beyazsu'], ar: ['بياض سو'], far: [11, -49] },
  'girnavaz-hoyugu': { tr: ['Gırnavaz'], en: ['Girnavaz'], ar: ['تل كرنواز'], far: [-7, -70] },
  kalecik: { tr: ['Kalecik'], en: ['Kalecik'], ar: ['قلعه جك'], far: [-13, -96] },
  'mor-evgin-manastiri': { tr: ['Mor Evgin'], en: ['Mor Evgin', 'Monastery'], ar: ['دير مار', 'أوكين'], far: [-17, -20] },
  'nusaybin-suriye-siniri': { tr: ['Suriye', 'Sınırı'], en: ['Syrian', 'Border'], ar: ['الحدود', 'السورية'], under: { tr: ['girilmez'], en: ['no entry'], ar: ['الدخول ممنوع'] }, warn: true },

  // Sehirlerin altinda, burada yasayan oteki dillerdeki adlari.
  mardin: { tr: ['Mardin'], en: ['Mardin'], ar: ['ماردين'], size: 21, under: { tr: ['Mêrdîn', 'ماردين', 'syriac'], en: ['Mêrdîn', 'ماردين', 'syriac'], ar: ['Mardin', 'Mêrdîn', 'syriac'] } },
  nusaybin: { tr: ['Nusaybin'], en: ['Nusaybin'], ar: ['نصيبين'], size: 21, under: { tr: ['Nisêbîn', 'نصيبين', 'syriac'], en: ['Nisêbîn', 'نصيبين', 'syriac'], ar: ['Nusaybin', 'Nisêbîn', 'syriac'] } },
};
const LANGUAGES = ['tr', 'en', 'ar'];
const PLACED = JSON.parse(readFileSync(new URL('./prints/arrangement.json', import.meta.url), 'utf8'));

/** Cizim biriminin baski sirasindaki pikseli; dosyada uce iner (@3x). */
const U = 9;
const LINE = 1.02;

function lettering(text, size) {
  const font = /[\u0600-\u06ff]/.test(text) ? arabic : latin;
  const k = size / font.unitsPerEm;
  const run = font.layout(text);
  let x = 0;
  const d = run.glyphs.map((glyph, i) => {
    const at = x + run.positions[i].xOffset * k;
    x += run.positions[i].xAdvance * k + (font === latin ? size * 0.012 : 0);
    return glyph.path.commands.map(({ command, args }) => ({ moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'z' })[command] + args.map((v, j) => (j % 2 ? -v * k : at + v * k).toFixed(2)).join(' ')).join('');
  }).join('');
  return { d, width: x };
}

/** Sekillerin kapladigi kutu; yaylarin denetim noktalari biraz pay birakir. */
function bounds(shapes) {
  const b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const { d } of shapes) {
    let x = 0;
    let y = 0;
    for (const [, c, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
      const v = rest.trim().split(/[\s,]+/).filter(Boolean).map(Number);
      const see = () => { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); };
      if (c === 'h') { x += v[0]; see(); } else if (c === 'v') { y += v[0]; see(); } else if (c === 'H') { x = v[0]; see(); } else if (c === 'V') { y = v[0]; see(); }
      else if (c === 'A') for (let i = 0; i < v.length; i += 7) { x = v[i + 5]; y = v[i + 6]; see(); }
      else if (c === 'a') for (let i = 0; i < v.length; i += 7) { const r = v[i]; b[1] = Math.min(b[1], y - r); b[3] = Math.max(b[3], y + r); x += v[i + 5]; y += v[i + 6]; see(); }
      else if (c !== 'z') for (let i = 0; i < v.length; i += 2) { x = v[i]; y = v[i + 1]; see(); }
    }
  }
  return b;
}

/** Alt satirin bir parcasi. Suryanicenin harfi hazir cizgidir (src/brand/cityNames.ts). */
function piece(id, text, size) {
  if (text !== 'syriac') return lettering(text, /[\u0600-\u06ff]/.test(text) ? size * 1.14 : size);
  const { d, box: [left, , right] } = CITY_NAMES[id].find((n) => n.language === 'syriac').outline;
  const k = (size / 100) * 0.92;
  return { d, k, left, width: (right - left) * k };
}

/**
 * Adin gorseli: tabani resmin alt kenaridir, ortasi yerin noktasi. `under` adin altindaki kucuk
 * satirdir: girilmeyen yerin uyarisi ya da sehrin oteki dillerdeki adlari.
 */
async function printName(id, lang, lines, size, under, warn) {
  const rtl = lines.some((t) => /[\u0600-\u06ff]/.test(t));
  const [body, step, first] = rtl ? [size * 1.16, size * 1.16, size * 1.04] : [size, size * LINE, size * 0.98];
  const words = lines.map((t) => lettering(t, body));
  const small = size > 20 ? 12.4 : 12.2;
  const pieces = (under ?? []).map((t) => piece(id, t, small));
  const gap = small * 0.62;
  const row = pieces.reduce((s, w) => s + w.width, 0) + gap * Math.max(0, pieces.length - 1);
  const width = Math.max(row, ...words.map((w) => w.width));
  const half = Math.ceil(width / 2 + 5);
  const last = first + (lines.length - 1) * step;
  const below = last + (rtl ? size * 0.5 : size * 0.22) + small * 0.98;
  const bottom = pieces.length ? below + small * 0.36 : last + size * (rtl ? 0.5 : 0.3);
  const height = Math.ceil(bottom + size * 0.18);
  for (const [mode, map, ink] of [['day', MAP_DAY, '#2B1A10'], ['night', MAP_NIGHT, '#F6E7C9']]) {
    const label = words.map(({ d, width: w }, i) => `<path transform="translate(${(-w / 2).toFixed(2)} ${(first + i * step).toFixed(2)})" d="${d}" fill="${ink}" stroke="${map.halo}" stroke-width="${(size * 0.3).toFixed(2)}" stroke-linejoin="round" paint-order="stroke"/>`).join('');
    let x = -row / 2;
    const note = warn ? (mode === 'day' ? '#98261C' : '#F2A08A') : map.word;
    const line = pieces.map(({ d, k = 1, left = 0, width: w }) => {
      const at = `translate(${(x - left * k).toFixed(2)} ${below.toFixed(2)}) scale(${k})`;
      x += w + gap;
      return `<path transform="${at}" d="${d}" fill="${note}" stroke="${map.halo}" stroke-width="${((small * 0.3) / k).toFixed(2)}" stroke-linejoin="round" paint-order="stroke"/>`;
    }).join('');
    await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${half * 6}" height="${height * 3}" viewBox="${-half} 0 ${half * 2} ${height}">${line}${label}</svg>`)).webp({ quality: 70, alphaQuality: 90, effort: 6 }).toFile(join(outDir, `${id}-${lang}-${mode}@3x.webp`));
  }
  return { width: half * 2, height, words: width, bottom };
}

async function cutOut(id, spec) {
  const rows = [new Row()];
  PINS[id](rows[0], id, () => rows[rows.push(new Row()) - 1]);
  const shapes = rows.flatMap((r) => r.shapes());
  const [x0, y0, x1, y1] = bounds(shapes);
  const half = Math.ceil(Math.max(-x0, x1) + 4);
  const frame = { x: -half, y: Math.floor(y0 - 4), width: half * 2 };
  frame.height = Math.ceil(y1 + 4) - frame.y;

  const press = bench(frame, U, { ...CITY, wobble: 0.8 });
  const { W, H, N } = press;
  const plan = await press.plan(shapes, 'day', true, { ground: true });
  const own = await press.only(shapes, () => true, 0.2, 0.08, 0.14, 1.5);
  // Kagidin payi: resmi haritanin sokaklarindan ayirir.
  const paper = await press.only(shapes, () => true, 0.5, 0.16, 0.22, 5.4);
  const glow = await press.only(shapes, (s) => s.m === 'window' || s.m === 'void', 0.16, 0.12, 0.12);

  // Isaretin yeri: resmin sag yakasindaki catinin kosesi. Solu minareli yapida havada kalmaz.
  let roof = H;
  for (let x = Math.round((x1 - 14 - frame.x) * U); x < Math.round((x1 - 2 - frame.x) * U); x++) for (let y = 0; y < roof; y++) if (own[y * W + x] > 128) roof = y;

  for (const [mode, inks, map] of [['day', { ...INKS.day, slope: '#B9B774' }, MAP_DAY], ['night', { ...LIT, slope: '#8C8547' }, MAP_NIGHT]]) {
    const px = press.compose(plan, inks, { frame: false });
    const ground = hex(map.halo);
    const shine = mode === 'night' ? hex(LIT.glow) : null;
    const rgba = Buffer.alloc(N * 4);
    for (let i = 0; i < N; i++) {
      const a = own[i] / 255;
      for (let k = 0; k < 3; k++) {
        let v = px[i * 3 + k];
        if (shine && glow[i]) v += (shine[k] - v) * (glow[i] / 255);
        rgba[i * 4 + k] = ground[k] + (v - ground[k]) * a;
      }
      rgba[i * 4 + 3] = Math.max(own[i], paper[i]);
    }
    await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).resize(frame.width * 3, frame.height * 3, { fit: 'fill' }).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(join(outDir, `${id}-${mode}@3x.webp`));
  }
  const names = {};
  for (const lang of LANGUAGES) names[lang] = await printName(id, lang, spec[lang], spec.size ?? 15.4, spec.under?.[lang], spec.warn);
  return { width: frame.width, height: frame.height, x: -frame.x, y: -frame.y, picture: [x0, y0, x1, y1], badge: [x1 - 3, frame.y + roof / U - 1], names };
}

mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) rmSync(join(outDir, f));

const r1 = (v) => Math.round(v * 10) / 10;
const asset = (file) => `require('../../assets/images/pins/${file}.webp')`;
const entries = [];
for (const [id, spec] of Object.entries(NAMES)) {
  const p = await cutOut(id, spec);
  const pays = Object.entries({ ...PLACED[id], far: spec.far }).filter(([, v]) => v?.some(Boolean)).map(([k, v]) => `${k}: [${v.join(', ')}], `).join('');
  const names = LANGUAGES.map((l) => { const n = p.names[l]; return `${l}: { size: [${n.width}, ${n.height}], words: ${r1(n.words)}, bottom: ${r1(n.bottom)}, day: ${asset(`${id}-${l}-day`)}, night: ${asset(`${id}-${l}-night`)} }`; }).join(', ');
  entries.push(`  '${id}': { width: ${p.width}, height: ${p.height}, foot: [${p.x}, ${p.y}], picture: [${p.picture.map(r1).join(', ')}], badge: [${p.badge.map(r1).join(', ')}], ${pays}day: ${asset(`${id}-day`)}, night: ${asset(`${id}-night`)}, names: { ${names} } },`);
}
writeFileSync(
  join(root, 'src', 'art', 'pins.ts'),
  `// scripts/generate-pins.mjs uretir; elle duzenlenmez.
import type { ImageRequireSource } from 'react-native';

/** Resmin altında duran basılı ad. */
export interface PinName {
  /** Görselin boyu, nokta. */
  size: [number, number];
  /** Yazının eni ve resmin tabanından alt kenarına kadar boyu. */
  words: number;
  bottom: number;
  day: ImageRequireSource;
  night: ImageRequireSource;
}

export interface Pin {
  /** Görselin boyu, nokta. */
  width: number;
  height: number;
  /** Yerin haritadaki noktasının görseldeki yeri. */
  foot: [number, number];
  /** Yapının o noktaya göre kapladığı kutu: sol, üst, sağ, alt. */
  picture: [number, number, number, number];
  /** Gezildi işaretinin ya da rota sırasının ortası. */
  badge: [number, number];
  /** Şehrin bütünü görünürken gerçek noktasından ne kadar açıkta durduğu. */
  shift?: [number, number];
  /** Yakından bakınca da koruduğu pay: birkaç adım ötede başka bir yapı var. */
  near?: [number, number];
  /** Yörenin bütünü görünürken ne kadar açıkta durduğu. */
  far?: [number, number];
  day: ImageRequireSource;
  night: ImageRequireSource;
  names: Record<'tr' | 'en' | 'ar', PinName>;
}

export const PINS: Record<string, Pin> = {
${entries.join('\n')}
};
`,
);
const files = readdirSync(outDir);
console.log(`${files.length} gorsel, ${(files.reduce((a, f) => a + statSync(join(outDir, f)).size, 0) / 1024).toFixed(0)} KB`);
