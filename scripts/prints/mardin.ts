import {
  block, circle, cut, cypress, donkey, kite, laundry, minaret, person, pigeons, plainDome, pointedArch, poly, rect, ribbedDome, roundArch, Row, seeded, taht, tree, tuft,
  type Scene, type Tone,
} from './shapes.ts';

/**
 * Mardin, Mezopotamya ovasından (güneyden) bakışla: sırtta kale, yamaca kademelenen
 * taş evler, aralarında durakların kendisi. Batı solda, doğu sağdadır. Sıra ve
 * yükseklik gerçeğe uyar; yapılar okunabilsin diye aralıklar açılmıştır.
 */

const W = 980;
const H = 430;
/** Bakış noktasının karşısı: bunun solundaki evler sağ, sağındakiler sol yüzünü gösterir. */
const EYE = 500;

const TONES: Tone[] = ['s0', 's1', 's2', 's3'];

interface Terrace {
  y: number;
  k: number;
  x0: number;
  x1: number;
  haze: number;
}

const TERRACES: Terrace[] = [
  { y: 240, k: 0.44, x0: 306, x1: 702, haze: 0.34 },
  { y: 254, k: 0.49, x0: 284, x1: 722, haze: 0.28 },
  { y: 269, k: 0.54, x0: 264, x1: 740, haze: 0.22 },
  { y: 285, k: 0.59, x0: 247, x1: 754, haze: 0.17 },
  { y: 302, k: 0.65, x0: 232, x1: 766, haze: 0.13 },
  { y: 320, k: 0.71, x0: 219, x1: 777, haze: 0.09 },
  { y: 339, k: 0.78, x0: 208, x1: 786, haze: 0.06 },
  { y: 359, k: 0.85, x0: 199, x1: 794, haze: 0.03 },
  { y: 381, k: 0.93, x0: 191, x1: 800, haze: 0.01 },
  { y: 405, k: 1.02, x0: 184, x1: 806, haze: 0 },
];

/** Durakların oturduğu yer: hangi basamak, hangi aralık. Evler buraya girmez, önünü de kapatmaz. */
const PLOTS: Record<string, { terrace: number; x: number; w: number }> = {
  'kirklar-kilisesi': { terrace: 6, x: 210, w: 62 },
  'latifiye-camii': { terrace: 9, x: 226, w: 84 },
  'cumhuriyet-meydani': { terrace: 8, x: 326, w: 88 },
  'mardin-muzesi': { terrace: 6, x: 332, w: 78 },
  'mardin-ulu-camii': { terrace: 8, x: 432, w: 104 },
  'zinciriye-medresesi': { terrace: 2, x: 456, w: 92 },
  'revakli-carsi': { terrace: 9, x: 556, w: 108 },
  abbaralar: { terrace: 6, x: 566, w: 48 },
  'sehidiye-medresesi': { terrace: 5, x: 628, w: 66 },
  'sakip-sabanci-kent-muzesi': { terrace: 7, x: 702, w: 92 },
};

const ALL_X: [string, number][] = Object.entries(PLOTS).map(([id, p]) => [id, p.x + p.w / 2]);

/** Arkadaki durağın görünmesi için bu aralıktaki evin çıkabileceği en fazla yükseklik. */
function sightline(terrace: number, x: number, w: number): number {
  let cap = Infinity;
  for (const p of Object.values(PLOTS)) {
    if (p.terrace >= terrace || x + w < p.x || x > p.x + p.w) continue;
    cap = Math.min(cap, TERRACES[terrace].y - TERRACES[p.terrace].y + 3);
  }
  return cap;
}
/** Bir evin penceresi, en yakın durak ziyaret edilince ışır. */
function nearest(x: number): string {
  let best = ALL_X[0];
  for (const s of ALL_X) if (Math.abs(s[1] - x) < Math.abs(best[1] - x)) best = s;
  return best[0];
}

/** Boş damlar: üstlerine taht kurulur, çamaşır asılır. */
const roofs: { terrace: number; x: number; y: number; w: number }[] = [];

function house(row: Row, rnd: () => number, x: number, terrace: number, w: number) {
  const { y, k } = TERRACES[terrace];
  const cap = sightline(terrace, x, w);
  const tone = TONES[Math.floor(rnd() * 4)];
  const side = x + w / 2 < EYE ? 'R' : 'L';
  const sideW = 1.5 * k + (Math.abs(x + w / 2 - EYE) / W) * 15 * k;
  const h = Math.min((17 + rnd() * 15) * k, cap);
  block(row, x, y, w, h, { tone, side, sideW, cornice: 1.3 * k });

  const stop = nearest(x + w / 2);
  const clear = side === 'L' ? x + sideW : x;
  const inner = w - sideW;
  const kind = rnd();

  if (kind < 0.24 && w > 26 * k) {
    // Revaklı ev: yan yana sivri kemerler.
    const count = Math.max(2, Math.floor(inner / (9.5 * k)));
    const step = inner / count;
    for (let i = 0; i < count; i++) {
      row.add('void', pointedArch(clear + step * i + step * 0.2, y - h * 0.16, step * 0.6, Math.min(h * 0.6, 14 * k)));
    }
  } else if (kind < 0.36) {
    // Eyvan: tek büyük kemer.
    const aw = Math.min(inner * 0.46, 12 * k);
    row.add('void', pointedArch(clear + (inner - aw) / 2, y, aw, h * 0.74));
  } else {
    const count = Math.max(1, Math.floor(inner / (8 * k)));
    const step = inner / count;
    for (let i = 0; i < count; i++) {
      if (rnd() < 0.2) continue;
      row.add('window', roundArch(clear + step * i + step / 2 - 1.5 * k, y - h * 0.34, 3 * k, 6.4 * k), rnd() < 0.52 ? stop : undefined, true);
    }
  }

  // Üst kat avludan geri çekilir: küçük bir blok daha.
  const upper = cap === Infinity && rnd() < 0.42;
  if (!upper) roofs.push({ terrace, x, y: y - h - 1.3 * k, w });
  if (upper) {
    const uw = w * (0.4 + rnd() * 0.25);
    const ux = x + (side === 'R' ? 0 : w - uw);
    const uh = (9 + rnd() * 6) * k;
    block(row, ux, y - h - 1.3 * k, uw, uh, {
      tone: TONES[Math.floor(rnd() * 4)], side, sideW: sideW * 0.7, cornice: 1.1 * k,
    });
    row.add('window', roundArch(ux + uw / 2 - 1.3 * k, y - h - uh * 0.25, 2.6 * k, 5 * k), stop, true);
  }
}
function castle(row: Row) {
  const id = 'mardin-kalesi';
  // Kayanın hattı t-castle fotoğrafındaki siluetten çıkarıldı.
  const map = ([px, py]: readonly [number, number]) => [286 + (px - 100) * 0.72, 142 + (py - 100) * 0.8] as const;
  const top: (readonly [number, number])[] = [
    [96, 152], [100, 138], [108, 114], [118, 107], [134, 112], [150, 116], [163, 128], [176, 120], [192, 124],
    [214, 133], [240, 128], [268, 124], [292, 121], [318, 116], [356, 116], [364, 108], [396, 103], [430, 99],
    [470, 108], [505, 121], [540, 127], [574, 121], [600, 137], [638, 135], [655, 150], [660, 168], [676, 165],
    [690, 170], [694, 186], [708, 196], [712, 214],
  ];
  const foot: (readonly [number, number])[] = [
    [690, 212], [650, 206], [606, 196], [560, 188], [510, 184], [460, 178], [410, 166], [360, 158], [300, 162],
    [240, 164], [180, 162], [130, 158],
  ];
  row.add('rock', poly([...top, ...foot].map(map)), id);

  // Dik kaya yüzü: ışık alan dilimler ve aralarındaki yarıklar.
  const rnd = seeded(41);
  const topY = (x: number) => {
    for (let i = 1; i < top.length; i++) {
      if (x <= top[i][0]) {
        const t = (x - top[i - 1][0]) / (top[i][0] - top[i - 1][0] || 1);
        return top[i - 1][1] + (top[i][1] - top[i - 1][1]) * t;
      }
    }
    return top[top.length - 1][1];
  };
  const footY = (x: number) => 156 + Math.max(0, (x - 340) / 360) * 54;
  for (let x = 106; x < 700; x += 7 + rnd() * 13) {
    const w = 3 + rnd() * 6;
    const a = topY(x) + 2 + rnd() * 5;
    const b = a + (footY(x) - a) * (0.45 + rnd() * 0.5);
    const lean = (rnd() - 0.5) * 7;
    row.add(rnd() < 0.55 ? 'rockShade' : 'rockLight',
      poly([[x, a], [x + w, a + 2 + rnd() * 4], [x + w * 0.5 + lean, b], [x + lean * 0.6, b - 5]].map((p) => map([p[0], p[1]]))), id);
  }

  // Sırttaki sur kalıntıları: üstleri yıkık, yer yer mazgallı.
  const wall = seeded(77);
  for (const [px, pw, py, ph] of [[300, 40, 121, 9], [346, 16, 117, 15], [392, 46, 104, 9], [436, 34, 101, 11], [470, 12, 108, 14], [548, 30, 126, 9], [596, 14, 136, 11]] as const) {
    const teeth = Math.max(3, Math.round(pw / 7));
    const crown = Array.from({ length: teeth * 2 }, (_, i) => {
      const at = px + (pw * (Math.floor(i / 2) + (i % 2))) / teeth;
      const level = Math.floor(i / 2) % 2 ? 0.55 : 1;
      return [at, py - ph * (level - (wall() < 0.3 ? 0.3 : 0) + (wall() - 0.5) * 0.12)] as [number, number];
    });
    row.add('s2', poly([[px, py + 5], ...crown, [px + pw, py + 5]].map((q) => map([q[0], q[1]]))), id);
    if (pw < 18) row.add('void', rect(map([px + pw * 0.4, 0])[0], map([0, py - ph * 0.45])[1], 1.6, 3.4), id);
  }
}const LANDMARKS: Record<string, (row: Row, x: number, y: number) => void> = {
  'kirklar-kilisesi'(row, x, y) {
    const id = 'kirklar-kilisesi';
    block(row, x, y, 62, 25, { tone: 's3', side: 'R', sideW: 7, stop: id });
    row.add('void', pointedArch(x + 24, y, 11, 18), id);
    for (const dx of [6, 14, 41]) row.add('window', roundArch(x + dx, y - 9, 3.6, 8), id);
    // Çan kulesi: dört ayak üstünde küçük kubbe ve haç.
    const tx = x + 30;
    block(row, tx - 7, y - 25, 14, 8, { tone: 's1', side: 'R', sideW: 3, stop: id, cornice: 1.2 });
    block(row, tx - 5.5, y - 34, 11, 13, { tone: 's0', side: 'R', sideW: 2.4, stop: id, cornice: 1.2 });
    row.add('void', roundArch(tx - 3.4, y - 35, 5.4, 10), id);
    plainDome(row, tx, y - 48, 5.4, 6.5, id);
    row.add('dome', rect(tx - 0.6, y - 63, 1.2, 9), id);
    row.add('dome', rect(tx - 2.8, y - 60.4, 5.6, 1.2), id);
  },

  'latifiye-camii'(row, x, y) {
    const id = 'latifiye-camii';
    block(row, x + 26, y, 58, 21, { tone: 's1', side: 'R', sideW: 6, stop: id });
    for (const dx of [34, 44, 54, 64]) row.add('window', roundArch(x + dx, y - 5, 4.4, 10), id);
    plainDome(row, x + 60, y - 22, 13, 13, id);
    // Mukarnaslı taç kapı.
    block(row, x, y, 27, 45, { tone: 's2', side: 'R', sideW: 5, stop: id, cornice: 2 });
    row.add('shade', pointedArch(x + 3.4, y, 15.4, 37), id);
    row.add('void', pointedArch(x + 6, y, 10.2, 22), id);
    for (let i = 0; i < 4; i++) row.add('edge', rect(x + 7.4 + i * 0.9, y - 25 - i * 2.4, 7.4 - i * 1.8, 1.1), id);
    minaret(row, x + 76, y - 18, 8.6, 78, { stop: id, tone: 's1', balconies: [0.8], bands: [0.3, 0.55], base: { h: 6, k: 1.3 } });
  },

  'cumhuriyet-meydani'(row, x, y) {
    const id = 'cumhuriyet-meydani';
    // Ovaya bakan teras: taş korkuluk ve gölge veren iki ağaç.
    row.add('s3', rect(x, y - 13, 88, 13), id);
    row.add('edge', rect(x - 1, y - 15, 90, 2), id);
    for (let i = 0; i < 14; i++) row.add('shade', roundArch(x + 2.4 + i * 6.1, y - 2, 3.8, 9), id);
  },

  'mardin-muzesi'(row, x, y) {
    const id = 'mardin-muzesi';
    block(row, x + 26, y, 52, 38, { tone: 's1', stop: id });
    for (let i = 0; i < 4; i++) {
      row.add('void', roundArch(x + 29 + i * 12, y - 21, 9, 14), id);
      row.add('void', pointedArch(x + 29.6 + i * 12, y, 7.8, 14), id);
    }
    row.add('edge', rect(x + 26, y - 20, 52, 1.6), id);
    block(row, x, y, 28, 52, { tone: 's0', side: 'R', sideW: 5, stop: id });
    for (const dy of [36, 20]) for (const dx of [3.4, 10, 16.6]) row.add('window', roundArch(x + dx, y - dy, 3.6, 8.4), id);
    row.add('window', roundArch(x + 9, y, 5.6, 11), id);
    for (let i = 0; i < 9; i++) row.add('edge', rect(x + i * 3.2, y - 55.6, 1.8, 2.4), id);
    for (let i = 0; i < 16; i++) row.add('edge', rect(x + 29 + i * 3.1, y - 41.4, 1.7, 2.2), id);
  },

  'mardin-ulu-camii'(row, x, y) {
    const id = 'mardin-ulu-camii';
    block(row, x + 18, y, 86, 23, { tone: 's3', side: 'R', sideW: 3, stop: id, cornice: 1.8 });
    for (let i = 0; i < 6; i++) row.add('void', pointedArch(x + 24 + i * 13, y, 7.6, 14), id);
    row.add('s1', poly([[x + 44, y - 25], [x + 47, y - 33], [x + 77, y - 33], [x + 80, y - 25]]), id);
    row.add('edge', rect(x + 46.4, y - 34.2, 31.2, 1.4), id);
    ribbedDome(row, x + 62, y - 34, 15, 20, id, 11);
    minaret(row, x + 8, y, 10.4, 126, {
      stop: id, tone: 's1', balconies: [0.84], bands: [0.14, 0.32, 0.5, 0.67], base: { h: 24, k: 1.42 }, cap: 'ribbed',
    });
    const y0 = y - 24;
    for (const b of [0.23, 0.41, 0.585]) row.add('shade', circle(x + 8, y0 - 102 * b, 1.9), id);
  },

  'zinciriye-medresesi'(row, x, y) {
    const id = 'zinciriye-medresesi';
    block(row, x, y, 92, 19, { tone: 's0', side: 'R', sideW: 2, stop: id, cornice: 1.6 });
    for (const dx of [31, 43, 55]) row.add('void', pointedArch(x + dx, y, 8, 13), id);
    // Taç kapı.
    block(row, x + 74, y, 18, 32, { tone: 's2', side: 'R', sideW: 2, stop: id });
    row.add('void', pointedArch(x + 78, y, 10, 25), id);
    // İkiz kaburgalı kubbeler.
    row.add('s1', rect(x + 3, y - 25, 22, 6), id);
    ribbedDome(row, x + 14, y - 25, 10.4, 14, id, 9);
    row.add('s1', rect(x + 40, y - 27, 32, 8), id);
    row.add('edge', rect(x + 39.4, y - 28, 33.2, 1.3), id);
    ribbedDome(row, x + 56, y - 28, 15.4, 21, id, 13);
  },

  'revakli-carsi'(row, x, y) {
    const id = 'revakli-carsi';
    block(row, x, y, 108, 26, { tone: 's1', side: 'L', sideW: 3, stop: id, cornice: 2 });
    for (let i = 0; i < 7; i++) {
      row.add('void', pointedArch(x + 7 + i * 14.4, y, 10.4, 20), id);
      if (i % 2 === 0) row.add('cloth', poly([[x + 7.6 + i * 14.4, y - 11], [x + 16.8 + i * 14.4, y - 11], [x + 18 + i * 14.4, y - 7.4], [x + 6.4 + i * 14.4, y - 7.4]]), id);
    }
  },

  abbaralar(row, x, y) {
    const id = 'abbaralar';
    // Üstünde ev, altında sokak: evin içinden geçen tonoz ve ucundaki ışık.
    block(row, x, y, 48, 43, { tone: 's2', side: 'L', sideW: 5, stop: id });
    row.add('void', pointedArch(x + 16, y, 19, 25), id);
    row.add('window', pointedArch(x + 19.6, y, 11.8, 16.6), id);
    row.add('boulder', pointedArch(x + 22.6, y, 5.8, 9.4), id);
    for (const dx of [11, 22, 33]) row.add('window', roundArch(x + dx, y - 31, 4, 8), id);
  },

  'sehidiye-medresesi'(row, x, y) {
    const id = 'sehidiye-medresesi';
    block(row, x + 10, y, 56, 23, { tone: 's1', side: 'L', sideW: 4, stop: id });
    for (let i = 0; i < 4; i++) row.add('void', pointedArch(x + 24 + i * 10, y, 7, 13), id);
    block(row, x + 1, y, 17, 33, { tone: 's0', side: 'L', sideW: 3.4, stop: id });
    row.add('window', roundArch(x + 7.6, y - 13, 6, 10), id);
    minaret(row, x + 10, y - 33, 9.4, 78, {
      stop: id, tone: 's1', balconies: [0.66, 0.9], flutes: 5, bands: [0.06], base: { h: 13, k: 1.55 },
    });
    for (const dx of [2.6, 17.4]) {
      row.add('edge', rect(x + dx - 0.9, y - 51, 1.8, 5), id);
      row.add('dome', circle(x + dx, y - 52, 1.9), id);
    }
  },

  'sakip-sabanci-kent-muzesi'(row, x, y) {
    const id = 'sakip-sabanci-kent-muzesi';
    block(row, x, y, 92, 27, { tone: 's3', side: 'L', sideW: 7, stop: id, cornice: 2 });
    for (let i = 0; i < 9; i++) row.add('window', roundArch(x + 11.4 + i * 8.9, y - 8, 4.6, 12), id);
    row.add('void', pointedArch(x + 48.4, y, 7, 13), id);
    row.add('shade', rect(x + 7, y - 5.4, 85, 0.9), id);
  },
};

/** Şehrin dışındaki dört durak: yamaçlarda ve ovada, küçük ve uzakta. */
function outliers(row: Row, rnd: () => number) {
  // Kızıltepe Ulu Camii: batıda, ovada. Uzun cephe, taç kapı, mihrap önü kubbesi.
  const k = 'kiziltepe-ulu-camii';
  block(row, 18, 398, 62, 17, { tone: 's2', side: 'R', sideW: 6, stop: k });
  row.add('s1', rect(40, 376, 20, 5), k);
  ribbedDome(row, 50, 376, 9.4, 12, k, 7);
  for (let i = 0; i < 6; i++) row.add('void', pointedArch(22 + i * 8.6, 398, 5, 11), k);

  // Kasımiye: şehrin batısında, ovaya açılan düzlükte. Taç kapı, iki kubbe, avlu revağı.
  const q = 'kasimiye-medresesi';
  block(row, 104, 366, 60, 24, { tone: 's1', side: 'R', sideW: 7, stop: q, cornice: 1.8 });
  for (let i = 0; i < 2; i++) row.add('void', pointedArch(108 + i * 9, 366, 6, 13), q);
  for (let i = 0; i < 2; i++) row.add('void', pointedArch(140 + i * 8.4, 366, 6, 13), q);
  block(row, 125, 366, 14, 34, { tone: 's0', side: 'R', sideW: 3, stop: q });
  row.add('void', pointedArch(127.6, 366, 7, 26), q);
  ribbedDome(row, 113, 341, 7, 9, q, 7);
  ribbedDome(row, 151, 341, 7, 9, q, 7);

  // Deyrulzafaran: doğudaki yamaçta kalın duvarlı manastır.
  const d = 'deyrulzafaran-manastiri';
  block(row, 846, 354, 66, 31, { tone: 's1', side: 'L', sideW: 9, stop: d, cornice: 1.8 });
  for (let i = 0; i < 6; i++) row.add('window', roundArch(860 + i * 8.4, 336, 3.8, 8), d);
  row.add('void', pointedArch(879, 354, 9, 15), d);
  for (let i = 0; i < 3; i++) row.add('shade', roundArch(891 + i * 6.6, 354, 4.6, 10), d);
  plainDome(row, 899, 321, 7, 8, d);
  row.add('dome', rect(898.4, 305, 1.2, 9), d);
  row.add('dome', rect(896.2, 307.6, 5.6, 1.2), d);

  // Dara: güneydoğuda, kayaya oyulmuş kemerler ve ayakta kalan duvarlar.
  const a = 'dara-antik-kenti';
  row.add('rock', poly([[918, 404], [921, 386], [930, 379], [944, 383], [952, 376], [966, 381], [974, 390], [979, 404]]), a);
  for (const [dx, w, h] of [[926, 7, 14], [936, 8, 18], [947.6, 8, 20], [959.4, 7, 15]] as const) row.add('void', pointedArch(dx, 404, w, h), a);
  row.add('rockLight', poly([[930, 379], [944, 383], [943, 386], [929, 383]]), a);

  for (const [tx, r] of [[92, 6], [172, 8], [838, 8], [918, 6.5]] as const) tree(row, rnd, tx, tx < 200 ? 370 : 358, r);
}

function build(): Scene {
  const rnd = seeded(1385);

  const far = new Row(0.35);
  far.add('ridgeFar',
    'M-120 306C-60 286 -10 292 40 282C96 270 132 284 190 276C250 268 300 250 372 252C470 254 560 262 640 254' +
    'C704 248 742 262 792 258C836 254 862 238 902 236C930 235 952 243 1000 238C1050 234 1092 252 1140 262V430H-120z');
  const near = new Row(0.12);
  near.add('ridgeNear',
    'M-120 352C-60 338 -20 344 30 336C78 328 118 336 170 318C214 302 246 268 300 252H700C742 268 772 300 812 316' +
    'C852 328 880 316 918 322C962 330 1010 340 1140 346V430H-120z');

  // Kayanın eteğinden ovaya inen yamaç. Tepesi kaya yüzünün altına girer.
  const hill = new Row(0.1);
  hill.add('slope',
    'M10 412C50 398 92 384 128 366C160 348 178 322 200 292C222 262 240 246 256 222C268 204 274 190 286 186C300 178 320 186 344 184' +
    'C372 181 396 188 424 186C452 183 474 184 498 190C522 197 540 196 566 203C590 209 612 206 640 214C668 221 694 220 726 228' +
    'C746 240 762 262 786 286C808 312 834 330 866 342C900 356 934 384 972 412z');
  for (let i = 0; i < 16; i++) {
    const bx = 276 + rnd() * 424;
    tree(hill, rnd, bx, 212 + ((bx - 276) / 424) * 22 + rnd() * 18, 1.8 + rnd() * 1.8);
  }
  for (const [bx, by, r] of [[196, 330, 4], [176, 352, 5], [214, 304, 3.4], [806, 318, 3.6], [824, 336, 4.6], [150, 372, 5]] as const) tree(hill, rnd, bx, by, r);
  // Yamacın otları ve kalemle açılmış eğim çizgileri.
  const wild = seeded(2208);
  for (let i = 0; i < 74; i++) {
    const side = i % 5;
    const x = side < 3 ? 292 + wild() * 420 : side === 3 ? 122 + wild() * 92 : 792 + wild() * 96;
    const y = side < 3 ? 197 + ((x - 292) / 420) * 24 + wild() * 26 : side === 3 ? 382 - (x - 122) * 0.62 + wild() * 16 : 308 + (x - 792) * 0.5 + wild() * 16;
    if (wild() < 0.55) tuft(hill, wild, x, y, 2 + wild() * 2.2);
    else {
      const l = 6 + wild() * 12;
      const d = x < 500 ? -0.42 : 0.4;
      hill.add('ink', cut([[x, y], [x + l * 0.5, y + l * 0.5 * d * 0.8], [x + l, y + l * d]], 0.8));
    }
  }
  const city: Row[] = [];
  const back = new Row(0.24);
  castle(back);
  city.push(back, hill);

  TERRACES.forEach((t, i) => {
    const row = new Row(t.haze);
    const taken = Object.values(PLOTS).filter((p) => p.terrace === i).map((p) => [p.x - 2, p.x + p.w + 2]);
    let x = t.x0;
    while (x < t.x1) {
      const w = (18 + rnd() * 26) * t.k;
      const hit = taken.find(([a, b]) => x + w > a && x < b);
      if (hit) {
        const gap = hit[0] - x;
        if (gap > 9 * t.k) house(row, rnd, x, i, gap);
        x = hit[1];
        continue;
      }
      house(row, rnd, x, i, Math.min(w, t.x1 - x + 6));
      x += w + (rnd() < 0.2 ? 2.5 * t.k : 0.4);
    }
    // Avlulardan taşan ağaçlar.
    const greens = i < 3 ? 2 : 4;
    for (let g = 0; g < greens; g++) {
      const gx = t.x0 + 14 + rnd() * (t.x1 - t.x0 - 28);
      if (sightline(i, gx - 6, 12) < Infinity || taken.some(([a, b]) => gx > a - 8 && gx < b + 8)) continue;
      if (rnd() < 0.4) cypress(row, gx, t.y, (17 + rnd() * 9) * t.k);
      else tree(row, rnd, gx, t.y + 1, (5 + rnd() * 3) * t.k);
    }
    for (const roof of roofs) {
      if (roof.terrace !== i || roof.w < 15 * t.k) continue;
      const luck = wild();
      if (luck < 0.2) taht(row, roof.x + 2 * t.k + wild() * (roof.w - 15 * t.k), roof.y, t.k);
      else if (luck < 0.31 && roof.w > 22 * t.k) laundry(row, wild, roof.x + 3 * t.k, roof.y, roof.w - 7 * t.k, t.k);
    }
    for (const [id, p] of Object.entries(PLOTS)) if (p.terrace === i) LANDMARKS[id](row, p.x, t.y);
    if (i === 8) {
      tree(row, rnd, 338, t.y - 14, 7);
      tree(row, rnd, 404, t.y - 14, 6.4);
    }
    city.push(row);
  });

  const front = new Row(0);
  outliers(front, rnd);
  front.add('plain', 'M-40 398C40 392 110 398 190 403C360 407 640 407 806 403C880 398 950 402 1020 398V430H-40z');
  front.add('plainDark', 'M-40 412C120 407 240 413 400 411C560 409 700 413 1020 406V430H-40z');
  front.add('field', 'M-40 421C90 416 210 423 360 420C400 419 420 422 440 430H-40z');
  front.add('field', 'M600 430C660 420 760 421 860 417C920 414 980 416 1020 414V430z');
  // Ekili tarlanın karıkları, uzakta tek noktaya koşar.
  for (let x = -60; x < 1050; x += 7 + wild() * 4) {
    if (x > 436 && x < 616) continue;
    const to = x + (500 - x) * 0.05;
    front.add('ink', cut([[x, 431], [(x + to) / 2 + wild() - 0.5, 426], [to, 421.6 + wild() * 2]], 0.9));
  }
  for (let i = 0; i < 60; i++) {
    const x = -20 + wild() * 1020;
    const l = 4 + wild() * 15;
    front.add('ink', cut([[x, 409 + wild() * 7], [x + l / 2, 409.6 + wild() * 7], [x + l, 409 + wild() * 7]].map(([a], _, all) => [a, all[0][1]] as [number, number]), 0.6));
  }
  const folk = new Row(0);
  const load = new Row(0);
  donkey(folk, load, 822, 417, 0.98, -1);
  person(folk, 801, 418, 0.98, 1);
  // Güvercinler ve damlardan uçurulan uçurtmalar.
  const sky = new Row(0);
  pigeons(sky, wild, 170, 196, 15, 40);
  pigeons(sky, wild, 926, 150, 6, 20);
  kite(sky, 800, 126, 11, 0.3, [716, 300]);
  kite(sky, 868, 172, 8, 0.42, [748, 316]);

  // Ova evlerin eteğini örter, ama uzak duraklar ovanın önünde durur.
  const ground = ['plain', 'plainDark', 'field', 'ink'];
  const isGround = (s: { m: string; stop?: string }) => ground.includes(s.m) && !s.stop;
  const plain = front.shapes().filter(isGround);
  const outside = front.shapes().filter((s) => !isGround(s));

  const stops: Scene['stops'] = {
    'kiziltepe-ulu-camii': { x: 50, y: 354 },
    'kasimiye-medresesi': { x: 132, y: 320 },
    'mardin-kalesi': { x: 512, y: 126 },
    'deyrulzafaran-manastiri': { x: 880, y: 296 },
    'dara-antik-kenti': { x: 950, y: 364 },
    'kirklar-kilisesi': { x: 240, y: 266 },
    'latifiye-camii': { x: 302, y: 288 },
    'cumhuriyet-meydani': { x: 372, y: 354 },
    'mardin-muzesi': { x: 346, y: 272 },
    'mardin-ulu-camii': { x: 440, y: 240 },
    'zinciriye-medresesi': { x: 512, y: 206 },
    'revakli-carsi': { x: 610, y: 367 },
    abbaralar: { x: 590, y: 284 },
    'sehidiye-medresesi': { x: 638, y: 194 },
    'sakip-sabanci-kent-muzesi': { x: 748, y: 320 },
  };
  return {
    width: W,
    height: H,
    stops,
    layers: [
      { depth: 0.35, shapes: far.shapes() },
      { depth: 0.7, shapes: near.shapes() },
      { depth: 1, shapes: [...city.flatMap((r) => r.shapes()), ...plain, ...outside, ...folk.shapes(), ...load.shapes(), ...sky.shapes()] },
    ],
  };
}

let cached: Scene | null = null;

export function mardinScene(): Scene {
  cached ??= build();
  return cached;
}
