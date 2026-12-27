import {
  block, circle, cut, cypress, kite, laundry, minaret, palm, pigeons, plainDome, pointedArch, poly, rect, roundArch, Row, seeded, taht, teaTable, tree, tuft,
  type Scene, type Tone,
} from './shapes.ts';

/**
 * Nusaybin, güneyden bakışla: arkada İzla dağları, sırtında Kalecik, yamacında Mor Evgin ve
 * Beyazsu vadisi; eteğinde Gırnavaz Höyüğü. Ovada yan yana
 * Zeynel Abidin'in minaresi ile Mor Yakup, önde kenti saran Çağ Çağ. İbn Cübeyr ve
 * İbn Battuta ırmağın kenti "bilezik gibi" sardığını yazar; çizimin tabanı odur.
 */

const W = 780;
const H = 430;
const EYE = 330;
const TONES: Tone[] = ['s0', 's1', 's2', 's3'];

const CENTERS: [string, number][] = [
  ['zeynel-abidin-camii', 150],
  ['barsi-parki', 232],
  ['kultur-inanc-parki', 280],
  ['mor-yakup-kilisesi', 366],
  ['kacakcilar-carsisi', 470],
  ['guzel-ticaret', 548],
  ['cagcag-deresi', 640],
];

function nearest(x: number): string {
  let best = CENTERS[0];
  for (const c of CENTERS) if (Math.abs(c[1] - x) < Math.abs(best[1] - x)) best = c;
  return best[0];
}

const wild = seeded(1021);

/** Ovadaki alçak, düz damlı evler. */
function street(row: Row, rnd: () => number, x0: number, x1: number, y: number, k: number) {
  let x = x0;
  while (x < x1) {
    const w = (22 + rnd() * 26) * k;
    if (rnd() < 0.16) {
      tree(row, rnd, x + w * 0.4, y + 1, (6 + rnd() * 4) * k);
      x += w * 0.8;
      continue;
    }
    const h = (14 + rnd() * 17) * k;
    const side = x + w / 2 < EYE ? 'R' : 'L';
    const sideW = 2 * k + (Math.abs(x + w / 2 - EYE) / W) * 12 * k;
    block(row, x, y, w, h, { tone: TONES[Math.floor(rnd() * 4)], side, sideW, cornice: 1.2 * k });
    const luck = wild();
    if (luck < 0.24 && w > 16 * k) taht(row, x + 2 * k + wild() * (w - 16 * k), y - h - 1.2 * k, k);
    else if (luck < 0.36 && w > 26 * k) laundry(row, wild, x + 3 * k, y - h - 1.2 * k, w - 7 * k, k);
    const clear = side === 'L' ? x + sideW : x;
    const inner = w - sideW;
    const cols = Math.max(1, Math.floor(inner / (8 * k)));
    const floors = h > 22 * k ? 2 : 1;
    for (let f = 0; f < floors; f++) {
      for (let i = 0; i < cols; i++) {
        if (rnd() < 0.22) continue;
        row.add('window', rect(clear + (inner / cols) * (i + 0.5) - 1.5 * k, y - h + (4.4 + f * 9.4) * k, 3 * k, 4.6 * k),
          rnd() < 0.5 ? nearest(x + w / 2) : undefined, true);
      }
    }
    x += w + (rnd() < 0.3 ? 4 * k : 0.5);
  }
}

/** Kat kat kireç taşı bantları görünen İzla yamaçları ve aralarından inen yeşil Beyazsu vadisi. */
function mountains(row: Row, rnd: () => number) {
  const id = 'beyazsu';
  // Sırt çizgisi: [x, y]. Bantlar bu çizgiyi aşağı doğru izler.
  const west: [number, number][] = [
    [-60, 306], [-10, 298], [50, 290], [104, 278], [150, 272], [204, 262], [246, 258], [290, 266], [344, 272],
    [398, 270], [450, 262], [496, 250], [540, 236], [578, 226], [606, 228], [628, 244], [646, 268], [662, 292], [672, 318],
  ];
  const east: [number, number][] = [
    [690, 318], [698, 292], [710, 264], [726, 238], [746, 222], [776, 214], [812, 216], [850, 222],
  ];
  for (const ridge of [west, east]) {
    const last = ridge[ridge.length - 1];
    row.add('slope', poly([...ridge, [last[0], 402], [ridge[0][0], 402]]));
    for (let band = 1; band < 9; band++) {
      const drop = band * 9.5 + band * band * 0.5;
      let run: [number, number][] = [];
      const flush = () => {
        if (run.length > 1) {
          const under = run.slice().reverse().map(([x, y]) => [x, y + 1.1 + rnd() * 1.4] as [number, number]);
          row.add(band % 3 === 0 ? 'rockLight' : 'rockShade', poly([...run, ...under]));
        }
        run = [];
      };
      for (const [x, y] of ridge) {
        // Tabakalar yatay kalır: sırt alçaldıkça bant kısalır, yer yer kopar.
        const by = y + drop + (rnd() - 0.5) * 2;
        if (by > 330 || rnd() < 0.16) flush();
        else run.push([x, by]);
      }
      flush();
    }
  }
  // Vadi tabanı: su ve iki yanında kavaklar.
  row.add('slope', rect(658, 338, 52, 64));
  row.add('field', 'M681 311C684 328 702 340 726 349V356H632V349C658 342 677 328 681 311z', id);
  row.add('water', 'M680 306C676 314 688 318 682 328C676 336 662 340 664 348H676C676 342 692 336 694 326C696 318 684 314 684 306z', id);
  const poplars: [number, number, number][] = [];
  for (let i = 0; i < 26; i++) {
    const t = Math.pow(i / 25, 0.8);
    const side = i % 2 ? 1 : -1;
    poplars.push([682 + side * (5 + t * 30) + (rnd() - 0.5) * 9 - t * 8, 308 + t * 38, 8 + t * 13 + rnd() * 3]);
  }
  poplars.sort((p, q) => p[1] - q[1]);
  for (const [px, py, ph] of poplars) cypress(row, px, py, ph);
}
function minaretZeynel(row: Row) {
  const id = 'zeynel-abidin-camii';
  // Avlu duvarı, mescit ve kurşuni kubbe.
  block(row, 138, 394, 92, 25, { tone: 's3', side: 'R', sideW: 6, stop: id, cornice: 1.8 });
  for (let i = 0; i < 4; i++) row.add('void', pointedArch(154 + i * 16, 394, 9, 16), id);
  row.add('s1', poly([[178, 367], [181, 361], [213, 361], [216, 367]]), id);
  plainDome(row, 197, 361, 15, 14, id);
  row.add('dome', rect(196.4, 341, 1.2, 7), id);

  // Minare: kare kaide, sütunceli sekizgen, uzun yivli gövde, iki şerefe.
  const x = 122;
  block(row, x - 13.5, 394, 27, 40, { tone: 's2', side: 'R', sideW: 5, stop: id, cornice: 1.6 });
  row.add('void', rect(x - 1, 362, 2, 7), id);
  block(row, x - 12, 352.4, 24, 20, { tone: 's1', side: 'R', sideW: 4.4, stop: id, cornice: 1.4 });
  for (let i = 0; i < 5; i++) row.add('shade', pointedArch(x - 10.4 + i * 4.3, 352.4, 3, 16), id);
  minaret(row, x, 331, 17, 178, {
    stop: id, tone: 's1', flutes: 7, balconies: [0.555, 0.83], bands: [0.05, 0.1, 0.68], base: { h: 5, k: 1.16 },
  });
}

function morYakup(row: Row, rnd: () => number) {
  const id = 'mor-yakup-kilisesi';
  const x = 306;
  const y = 388;
  block(row, x, y, 118, 72, { tone: 's1', side: 'L', sideW: 10, stop: id, cornice: 2.4 });
  // Alt bölümdeki eski örgü: antik vaftizhanenin cephesi.
  row.add('s2', poly([[x + 11, y - 42], [x + 68, y - 41], [x + 68, y - 33], [x + 71, y - 33], [x + 71, y - 23], [x + 77, y - 23], [x + 77, y], [x + 11, y]]), id);
  for (const dx of [20, 53, 76, 91, 102]) row.add('window', rect(x + dx, y - 53, 4, 7.4), id);
  for (const dx of [26, 53.6]) row.add('void', rect(x + dx, y - 33, 2.2, 4.4), id);
  row.add('void', rect(x + 80, y - 62, 1.4, 3.4), id);
  row.add('shade', roundArch(x + 31, y - 18, 13, 13), id);
  row.add('edge', roundArch(x + 46.4, y - 20.6, 12, 9), id);
  row.add('void', roundArch(x + 48, y - 20.6, 8.8, 7), id);
  row.add('void', rect(x + 49, y - 15, 7.4, 15), id);
  row.add('shade', pointedArch(x + 95, y, 10.4, 21), id);
  row.add('void', roundArch(x + 97, y, 6.4, 11), id);

  // Taş sıraları.
  for (let i = 0; i < 34; i++) {
    row.add('shade', rect(x + 12 + rnd() * 96, y - 68 + Math.floor(rnd() * 16) * 4.2, 4 + rnd() * 9, 0.4), id);
  }

  // Kazı alanı: duvar kalıntıları ve sütun gövdeleri.
  const ruins = new Row(0);
  for (let i = 0; i < 26; i++) {
    const rx = 292 + rnd() * 150;
    const rw = 5 + rnd() * 13;
    const rh = 3 + rnd() * 6;
    ruins.add(rnd() < 0.5 ? 'boulder' : 's2', rect(rx, 397 - rh, rw, rh), id);
    ruins.add('shade', rect(rx, 397 - 1.4, rw, 1.4), id);
  }
  for (const [cx, h] of [[300, 15], [331, 10], [408, 17], [421, 9], [436, 13]] as const) {
    ruins.add('boulder', rect(cx, 397 - h, 4.6, h), id);
    ruins.add('sideR', rect(cx + 3.2, 397 - h, 1.4, h), id);
    ruins.add('edge', rect(cx - 0.8, 397 - h - 1.6, 6.2, 1.8), id);
  }
  return ruins;
}

function bazaar(row: Row) {
  const id = 'kacakcilar-carsisi';
  const y = 380;
  for (const [x, w, h, tone] of [[436, 26, 38, 's0'], [462, 24, 31, 's2'], [486, 28, 42, 's1']] as const) {
    block(row, x, y, w, h, { tone, side: 'L', sideW: 3, stop: id });
    for (let i = 0; i < 3; i++) row.add('window', rect(x + 5.4 + i * 7, y - h + 6, 3.8, 6.6), id);
    row.add('void', rect(x + 4.4, y - 13, w - 7, 13), id);
    row.add('boulder', rect(x + 5.6, y - 5, w - 12, 5), id);
    // Tezgâhların üstündeki tente.
    row.add('cloth', poly([[x + 3, y - 15.6], [x + w - 1, y - 15.6], [x + w + 1.6, y - 9.4], [x + 0.4, y - 9.4]]), id);
    for (let i = 0; i < 3; i++) row.add('edge', rect(x + 6 + i * 7, y - 15.6, 2.6, 6.2), id);
  }
}

function shop(row: Row) {
  const id = 'guzel-ticaret';
  const y = 372;
  block(row, 530, y, 38, 30, { tone: 's3', side: 'L', sideW: 4, stop: id });
  row.add('window', rect(536, y - 16, 30, 16), id);
  row.add('cloth', rect(534, y - 22.6, 34, 5.6), id);
  // Vitrindeki raflar: bardaklar, tabaklar.
  for (let r = 0; r < 2; r++) {
    row.add('boulder', rect(538, y - 5 - r * 6, 17, 0.9), id);
    for (let i = 0; i < 5; i++) row.add('boulder', r ? circle(540 + i * 3.4, y - 12.6, 1.2) : rect(539 + i * 3.4, y - 8.4, 1.9, 3), id);
  }
  row.add('void', rect(557.6, y - 13, 6.4, 13), id);
}

/** Taş köprü ve kıyıdaki iri kayalar. */
function river(row: Row, rnd: () => number) {
  const id = 'cagcag-deresi';
  row.add('water', 'M650 344C640 352 612 356 620 366C640 378 716 378 740 392C756 400 790 398 800 398V430H-40V413C120 404 300 412 460 408C560 406 640 408 668 400C690 392 616 384 596 370C584 358 626 350 634 344z');
  for (const [x, y, w] of [
    [-20, 418, 120], [60, 424, 90], [140, 416, 60], [214, 422, 130], [330, 417, 70], [402, 425, 110], [470, 415, 80],
    [566, 421, 100], [640, 412, 60], [690, 424, 90], [700, 406, 56], [640, 374, 40], [676, 384, 34],
  ] as const) row.add('waterLight', poly([[x, y], [x + w * 0.5, y - 0.9], [x + w, y], [x + w * 0.5, y + 0.9]]));

  block(row, 604, 366, 64, 12, { tone: 's1', side: 'L', sideW: 2, stop: id, cornice: 2 });



  const stone = new Row(0);
  stone.add('water', roundArch(612, 367, 18, 9.6));
  stone.add('water', roundArch(638, 367, 18, 9.6));
  let x = -26;
  while (x < 800) {
    const r = 2.4 + rnd() * rnd() * 9;
    const y = 409 + Math.sin(x * 0.03) * 2 + (x > 650 ? -9 : 0) - r * 0.1;
    stone.add('boulder', poly([
      [x - r, y + r * 0.42], [x - r * 0.96, y - r * 0.12], [x - r * 0.58, y - r * 0.56], [x + r * 0.08, y - r * 0.7],
      [x + r * 0.66, y - r * 0.44], [x + r, y + r * 0.04], [x + r * 0.96, y + r * 0.42],
    ]));
    stone.add('sideR', poly([[x + r * 0.3, y - r * 0.62], [x + r * 0.66, y - r * 0.44], [x + r, y + r * 0.04], [x + r * 0.96, y + r * 0.42], [x + r * 0.44, y + r * 0.42]]));
    x += r * 1.5 + (rnd() < 0.55 ? 0 : 6 + rnd() * 26);
  }  return stone;
}

/** Kalecik: vadinin batısındaki kaya sırtında, kale gibi birbirine yaslanan evler. */
function village(rnd: () => number): Row[] {
  const id = 'kalecik';
  const crag = new Row(0.2);
  crag.add('rock', poly([[553, 250], [560, 240], [570, 233], [580, 229], [602, 230], [613, 236], [621, 245], [627, 256], [604, 260], [574, 258]]), id);
  for (const [x, y, l] of [[566, 242, 9], [577, 249, 7], [593, 250, 7], [607, 248, 8], [617, 247, 7]] as const) crag.add('rockShade', cut([[x, y], [x + 1, y + l / 2], [x, y + l]], 1.2), id);
  const rows = [crag];
  const terrace = (from: number, to: number, y: number, h: number) => {
    const row = new Row(0.16);
    for (let x = from; x < to - 4; ) {
      const w = Math.min(7 + rnd() * 4.6, to - x);
      const tall = h - 1 + rnd() * 3.6;
      block(row, x, y, w, tall, { tone: TONES[Math.floor(rnd() * 4)], side: 'L', sideW: 1.5, stop: id, cornice: 0.9 });
      const count = Math.max(1, Math.floor((w - 1.6) / 3.8));
      for (let i = 0; i < count; i++) row.add('window', rect(x + 2 + ((w - 2.4) / count) * (i + 0.5) - 0.9, y - tall + 2.4, 1.8, 3), id);
      x += w + 0.2;
    }
    rows.push(row);
  };
  terrace(577, 602, 230, 11);
  terrace(568, 610, 238, 8);
  terrace(575, 619, 245, 6.6);
  return rows;
}

/** Mor Evgin: doğu yamacında, keşiş mağaralarının önünde kiremit çatılı kilise ve çan kemeri. */
function monastery(): Row[] {
  const id = 'mor-evgin-manastiri';
  const cliff = new Row(0.2);
  cliff.add('rock', poly([[713, 272], [715, 255], [721, 244], [730, 237], [739, 240], [750, 230], [761, 233], [769, 243], [774, 256], [775, 272]]), id);
  cliff.add('rockLight', poly([[750, 230], [761, 233], [759, 236.6], [749, 234]]), id);
  for (const [x, y] of [[720.4, 259], [728, 253], [747, 243.4]] as const) cliff.add('void', roundArch(x, y, 3.6, 4.8), id);
  const church = new Row(0.12);
  block(church, 733, 272, 21, 14.6, { tone: 's1', side: 'L', sideW: 2.6, stop: id, cornice: 0 });
  church.add('dome', poly([[730.8, 257.8], [734.4, 250.6], [752.6, 250.6], [756.2, 257.8]]), id);
  for (const x of [738.4, 743.4, 748.4]) church.add('domeRib', rect(x, 251, 0.7, 6.6), id);
  for (const x of [738.4, 743.6, 748.8]) church.add('window', roundArch(x, 266, 2.2, 4.2), id);
  const yard = new Row(0.08);
  block(yard, 716, 272, 19, 8.6, { tone: 's3', side: 'L', sideW: 1.8, stop: id });
  for (const x of [720, 725, 730]) yard.add('void', roundArch(x, 272, 3.2, 5.4), id);
  yard.add('s0', roundArch(757, 272, 9.4, 15), id);
  yard.add('void', roundArch(759.2, 270, 5, 9.6), id);
  yard.add('bare', poly([[760.8, 264.4], [762.6, 264.4], [763.6, 268], [759.8, 268]]), id);
  yard.add('bare', rect(761, 251.4, 1.4, 6), id);
  yard.add('bare', rect(759.6, 252.9, 4.2, 1.4), id);
  return [cliff, church, yard];
}

/** Gırnavaz: kentin kuzeyindeki yuvarlak höyük; tepesinde Mir Osman ile Zeyneb'in mezarları. */
function mound(): Row[] {
  const id = 'girnavaz-hoyugu';
  const [x, y] = [592, 338];
  const hill = new Row(0.16);
  hill.add('plain', `M${x - 50} ${y}C${x - 43} ${y - 12} ${x - 32} ${y - 24} ${x - 17} ${y - 27.6}C${x - 6} ${y - 29.8} ${x + 8} ${y - 29.6} ${x + 18} ${y - 27}C${x + 33} ${y - 22.6} ${x + 44} ${y - 11} ${x + 50} ${y}z`, id);
  for (const [dy, l, r] of [[-22, -24, 25], [-16, -32, 33], [-10, -39, 40]] as const) hill.add('plainDark', cut([[x + l, y + dy + 1.6], [x + l * 0.4, y + dy - 0.4], [x + r * 0.3, y + dy - 0.6], [x + r, y + dy + 1.4]], 2.2), id);
  const graves = new Row(0.08);
  for (const dx of [-12, -4.2, 4.6, 12.4]) graves.add('trunk', rect(x + dx - 0.5, y - 39.6, 1, 11.6), id);
  graves.add('water', rect(x - 9.8, y - 32.8, 8.6, 5), id);
  graves.add('water', rect(x + 1.6, y - 33.2, 8.8, 5.2), id);
  graves.add('dome', poly([[x - 15.6, y - 39], [x - 14.6, y - 41.6], [x + 16, y - 43], [x + 16.8, y - 40]]), id);
  return [hill, graves];
}

/** Kentin güneyinde, sınırın iki çiti arasında kalan beş antik sütun. */
function columns(): Row[] {
  const id = 'nusaybin-suriye-siniri';
  const [left, y] = [558, 404];
  const row = new Row(0);
  const column = (dx: number, w: number, h: number, capital = 0) => {
    const x = left + dx;
    row.add('s1', poly([[x - w / 2, y], [x - w * 0.42, y - h], [x + w * 0.42, y - h], [x + w / 2, y]]), id);
    row.add('sideR', poly([[x + w * 0.14, y], [x + w * 0.12, y - h], [x + w * 0.42, y - h], [x + w / 2, y]]), id);
    if (capital) row.add('s2', poly([[x - w * 0.46, y - h], [x - w * 0.8, y - h - capital], [x + w * 0.8, y - h - capital], [x + w * 0.46, y - h]]), id);
    row.add('edge', rect(x - w * (capital ? 0.86 : 0.6), y - h - capital - 0.9, w * (capital ? 1.72 : 1.2), 1.3), id);
  };
  column(0, 6.8, 22);
  column(12.4, 5.2, 20.6, 5);
  column(21.6, 3.4, 17);
  column(29, 4.6, 19.4, 4.6);
  column(40.6, 5, 19.4, 4.6);
  row.add('s0', rect(left + 26, y - 29.6, 18, 4.8), id);
  const wire = new Row(0);
  for (const dx of [-7, 6, 18, 34, 47]) wire.add('ink', rect(left + dx, y - 7.6, 0.9, 8.8), id);
  for (const dy of [-6.2, -3]) {
    wire.add('ink', cut([[left - 9, y + dy], [left + 10, y + dy + 0.5], [left + 28, y + dy - 0.2], [left + 50, y + dy + 0.2]], 0.7), id);
    for (let x = left - 4; x < left + 48; x += 5.6) wire.add('ink', `${cut([[x - 0.9, y + dy - 1.1], [x + 0.9, y + dy + 1.4]], 0.5)}${cut([[x + 0.9, y + dy - 1.1], [x - 0.9, y + dy + 1.4]], 0.5)}`, id);
  }
  return [row, wire];
}

function build(): Scene {
  const rnd = seeded(359);

  const far = new Row(0.42);
  far.add('ridgeFar',
    'M-120 288C-40 262 30 256 110 244C190 232 250 226 330 232C410 238 470 220 550 206C620 194 700 190 780 200' +
    'C840 208 880 214 920 224V430H-120z');

  const hills = new Row(0.26);
  mountains(hills, rnd);

  for (let i = 0; i < 90; i++) {
    const x = -20 + wild() * 640;
    const y = 292 + wild() * 34;
    if (wild() < 0.6) tuft(hills, wild, x, y, 1.8 + wild() * 2);
    else hills.add('ink', cut([[x, y], [x + 7, y - 1 + wild() * 2], [x + 9 + wild() * 9, y + wild() * 2]], 0.7));
  }
  const back = new Row(0.3);
  street(back, rnd, -30, 640, 340, 0.72);
  const mid = new Row(0.14);
  street(mid, rnd, -30, 604, 358, 0.86);
  street(mid, rnd, 676, 800, 372, 0.86);

  // Barış Parkı: evlerin arasında yükselen çınarlar ve hurma.
  const park = new Row(0.05);
  for (const [x, r] of [[214, 13], [236, 16], [259, 12], [282, 9]] as const) tree(park, rnd, x, 374, r, 'barsi-parki');
  palm(park, 250, 376, 58, 'barsi-parki');

  const ground = new Row(0);
  ground.add('plain', 'M-40 372C80 366 220 372 330 370C440 368 560 372 604 368C640 380 700 384 760 388L820 392V430H-40z');
  ground.add('field', 'M-40 384C40 378 96 382 130 392C180 402 250 398 300 396C296 408 200 410 100 408C40 407 0 406 -40 408z');

  const shops = new Row(0.03);
  bazaar(shops);
  shop(shops);

  const water = new Row(0);
  const stones = river(water, rnd);

  const front = new Row(0);
  minaretZeynel(front);
  const ruins = morYakup(front, rnd);

  // Kültür İnanç Parkı: iki yapının arasındaki zeytinler ve servi.
  const garden = new Row(0);
  for (const [x, r] of [[250, 9], [268, 11.5], [290, 8]] as const) tree(garden, rnd, x, 398, r, 'kultur-inanc-parki');
  cypress(garden, 280, 398, 40, 'kultur-inanc-parki');
  cypress(garden, 240, 397, 30, 'kultur-inanc-parki');
  for (const [x, r] of [[24, 14], [50, 11], [78, 9], [8, 10]] as const) tree(garden, rnd, x, 398, r);
  palm(garden, 62, 399, 46);
  for (const [x, r] of [[462, 8], [520, 9], [742, 10], [766, 13]] as const) tree(garden, rnd, x, x > 700 ? 394 : 396, r);

  // Suyun kırışıkları.
  for (let i = 0; i < 40; i++) {
    const x = -20 + wild() * 800;
    const y = 414 + wild() * 14;
    const l = 8 + wild() * 20;
    water.add('ink', cut([[x, y], [x + l * 0.3, y - 1], [x + l * 0.6, y + 0.6], [x + l, y - 0.4]], 0.8));
  }
  const sky = new Row(0);
  pigeons(sky, wild, 214, 116, 14, 40);
  kite(sky, 560, 122, 11, 0.3, [508, 338]);
  teaTable(garden, 512, 405, 0.95);
  teaTable(garden, 46, 407, 0.9);

  const north = seeded(33);
  const order = [hills, ...village(north), ...monastery(), ...mound(), back, mid, park, ground, shops, water, front, ruins, garden, ...columns(), stones, sky];
  return {
    width: W,
    height: H,
    stops: {
      'zeynel-abidin-camii': { x: 122, y: 118 },
      'barsi-parki': { x: 246, y: 304 },
      'kultur-inanc-parki': { x: 268, y: 366 },
      'mor-yakup-kilisesi': { x: 366, y: 300 },
      'kacakcilar-carsisi': { x: 474, y: 328 },
      'guzel-ticaret': { x: 550, y: 330 },
      'cagcag-deresi': { x: 636, y: 340 },
      beyazsu: { x: 676, y: 278 },
      'girnavaz-hoyugu': { x: 592, y: 312 },
      kalecik: { x: 593, y: 228 },
      'mor-evgin-manastiri': { x: 744, y: 258 },
      'nusaybin-suriye-siniri': { x: 578, y: 390 },
    },
    layers: [
      { depth: 0.35, shapes: far.shapes() },
      { depth: 1, shapes: order.flatMap((r) => r.shapes()) },
    ],
  };
}

let cached: Scene | null = null;

export function nusaybinScene(): Scene {
  cached ??= build();
  return cached;
}
