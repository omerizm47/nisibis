import { block, circle, cut, cypress, minaret, palm, plainDome, pointedArch, poly, rect, ribbedDome, roundArch, Row, seeded, tree } from './shapes.ts';

/**
 * Haritada duran resimler: her yer kendi yapısıyla, aynı kalemle ve benzer boyda. Taban
 * çizgisi y = 0'dır, x = 0 yerin haritadaki noktasıdır. Bir birim ekranda bir noktadır.
 * `front` öncekilerin önünde duran yeni bir sıra açar.
 */
type Draw = (row: Row, id: string, front: () => Row) => void;

const windows = (row: Row, id: string, xs: number[], y: number, w = 3, h = 6) => {
  for (const x of xs) row.add('window', roundArch(x - w / 2, y, w, h), id);
};
const arches = (row: Row, id: string, xs: number[], y: number, w: number, h: number) => {
  for (const x of xs) row.add('void', pointedArch(x - w / 2, y, w, h), id);
};
const cross = (row: Row, id: string, x: number, y: number, k = 1) => {
  row.add('dome', rect(x - 0.7 * k, y - 8 * k, 1.4 * k, 8 * k), id);
  row.add('dome', rect(x - 2.6 * k, y - 6 * k, 5.2 * k, 1.4 * k), id);
};

export const PINS: Record<string, Draw> = {
  'mardin-ulu-camii'(row, id) {
    block(row, -18, 0, 46, 17, { tone: 's3', side: 'R', sideW: 3, stop: id, cornice: 1.6 });
    arches(row, id, [-9, 0, 9, 18], 0, 6, 11);
    row.add('s1', poly([[-6, -18], [-3, -23], [19, -23], [22, -18]]), id);
    ribbedDome(row, 8, -23, 10.5, 14, id, 7);
    minaret(row, -22, 0, 9, 60, { stop: id, tone: 's1', balconies: [0.8], bands: [0.2, 0.5], base: { h: 14, k: 1.4 }, cap: 'ribbed' });
  },
  'zinciriye-medresesi'(row, id) {
    block(row, -30, 0, 60, 15, { tone: 's0', side: 'R', sideW: 2, stop: id, cornice: 1.6 });
    arches(row, id, [-18, -9, 0, 9], 0, 6, 10);
    block(row, 16, 0, 14, 24, { tone: 's2', side: 'R', sideW: 2, stop: id });
    arches(row, id, [22.4], 0, 8, 18);
    ribbedDome(row, -20, -16, 8, 11, id, 7);
    row.add('s1', rect(-8, -20, 20, 5), id);
    ribbedDome(row, 2, -20, 10, 15, id, 9);
  },
  'kasimiye-medresesi'(row, id) {
    block(row, -31, 0, 62, 20, { tone: 's1', side: 'R', sideW: 4, stop: id, cornice: 1.6 });
    windows(row, id, [-25, -18, -11, 11, 18, 24.6], -12.4, 2.8, 4.8);
    arches(row, id, [-24, -15, 14, 23], 0, 5, 8.4);
    block(row, -7.5, 0, 15, 33, { tone: 's0', side: 'R', sideW: 2.4, stop: id, cornice: 2 });
    row.add('shade', pointedArch(-6, 0, 10.4, 27), id);
    arches(row, id, [-0.8], 0, 7, 17);
    ribbedDome(row, -23, -21, 5.6, 7.6, id, 5);
    ribbedDome(row, 23, -21, 5.6, 7.6, id, 5);
  },
  'mardin-muzesi'(row, id) {
    block(row, -4, 0, 32, 28, { tone: 's1', stop: id });
    for (const x of [2.5, 12, 21.5]) {
      row.add('void', roundArch(x - 3.6, -14.6, 7.2, 10.4), id);
      row.add('void', pointedArch(x - 3.2, 0, 6.4, 10.4), id);
    }
    row.add('edge', rect(-4, -13.6, 32, 1.4), id);
    block(row, -26, 0, 23, 40, { tone: 's0', side: 'R', sideW: 4, stop: id });
    windows(row, id, [-20.4, -12.6], -26, 4, 8.4);
    windows(row, id, [-20.4, -12.6], -13, 4, 8.4);
    windows(row, id, [-16.4], 0, 5.4, 9);
    for (let i = 0; i < 6; i++) row.add('edge', rect(-26 + i * 4, -44, 2.2, 2.8), id);
    for (let i = 0; i < 7; i++) row.add('edge', rect(-2.4 + i * 4.3, -31.8, 2.2, 2.6), id);
  },
  'sakip-sabanci-kent-muzesi'(row, id) {
    block(row, -30, 0, 60, 22, { tone: 's3', side: 'L', sideW: 4, stop: id, cornice: 2 });
    windows(row, id, [-21, -13, -5, 11, 19, 26], -8.6, 4.2, 9);
    windows(row, id, [-21, -13, 19, 26], -1.4, 3.4, 4.4);
    arches(row, id, [3], 0, 8.4, 15);
  },
  'mardin-kalesi'(row, id) {
    const top: [number, number][] = [[-33, -9], [-29, -17], [-22, -19], [-14, -16], [-6, -19], [4, -21], [12, -20], [20, -17], [27, -18], [33, -9]];
    row.add('rock', poly([[-36, 0], ...top, [37, -2], [34, 0], [18, 1.4], [-4, 0.6], [-22, 1.6]]), id);
    const rnd = seeded(11);
    for (let x = -30; x < 33; x += 4.6 + rnd() * 2.4) {
      const l = 8 + rnd() * 6;
      const y = -15 + Math.abs(x) * 0.16;
      row.add(rnd() < 0.6 ? 'rockShade' : 'rockLight', poly([[x, y], [x + 2 + rnd() * 1.4, y + 1.4], [x + 1.4 + rnd() - 0.5, y + l], [x + 0.2, y + l - 2.4]]), id);
    }
    // Sırttaki surlar: mazgallı, yer yer yıkık.
    for (const [x, w, y, teeth] of [[-26, 13, -17.6, 3], [-9, 21, -18.6, 5], [17, 11, -16.6, 3]] as const) {
      const crown: [number, number][] = [];
      for (let i = 0; i < teeth; i++) {
        const s = (w / teeth) * i;
        crown.push([x + s, y - 8], [x + s + (w / teeth) * 0.55, y - 8], [x + s + (w / teeth) * 0.55, y - 5.4], [x + s + w / teeth, y - 5.4]);
      }
      row.add('s2', poly([[x, y + 2], ...crown, [x + w, y + 2]]), id);
    }
    row.add('void', rect(0.4, -23, 2, 3.6), id);
  },
  'kirklar-kilisesi'(row, id) {
    block(row, -21, 0, 42, 18, { tone: 's3', side: 'R', sideW: 4.6, stop: id });
    arches(row, id, [0], 0, 8, 13);
    windows(row, id, [-14, 11.6], -5, 3.6, 7.4);
    block(row, -5.6, -18, 11.2, 14, { tone: 's0', side: 'R', sideW: 2.2, stop: id, cornice: 1.2 });
    row.add('void', roundArch(-3.4, -21, 5.4, 8.6), id);
    plainDome(row, 0, -33.4, 5.2, 6.4, id);
    cross(row, id, 0, -39);
  },
  'sehidiye-medresesi'(row, id) {
    block(row, -10, 0, 34, 17, { tone: 's1', side: 'R', sideW: 3, stop: id });
    arches(row, id, [2, 10, 18], 0, 5.6, 10);
    block(row, -20, 0, 14, 21, { tone: 's0', side: 'R', sideW: 2.6, stop: id });
    windows(row, id, [-14], -7, 4.6, 8);
    minaret(row, -13.4, -21, 8.6, 41, { stop: id, tone: 's1', balconies: [0.52, 0.86], flutes: 4, bands: [0.04], base: { h: 6, k: 1.4 } });
  },
  'latifiye-camii'(row, id) {
    block(row, -8, 0, 32, 16, { tone: 's1', side: 'R', sideW: 3.4, stop: id });
    windows(row, id, [0, 7, 14], -4, 3.6, 7.4);
    plainDome(row, 5, -17, 8.6, 9, id);
    block(row, -22, 0, 16, 28, { tone: 's2', side: 'R', sideW: 2.4, stop: id, cornice: 1.8 });
    row.add('shade', pointedArch(-19.8, 0, 10.4, 23), id);
    row.add('void', pointedArch(-18, 0, 6.8, 13.6), id);
    for (let i = 0; i < 3; i++) row.add('edge', rect(-17.4 + i * 0.9, -16 - i * 2, 5.6 - i * 1.8, 1.1), id);
    minaret(row, 18.4, -13, 7, 38, { stop: id, tone: 's1', balconies: [0.72], base: { h: 4, k: 1.3 } });
  },
  'revakli-carsi'(row, id) {
    block(row, -30, 0, 60, 23, { tone: 's1', side: 'L', sideW: 2.4, stop: id, cornice: 2 });
    [-20.6, -7, 6.6, 20.2].forEach((x, i) => {
      row.add('void', pointedArch(x - 5.4, 0, 10.8, 18), id);
      if (i % 2 === 0) row.add('cloth', poly([[x - 5, -10.4], [x + 5, -10.4], [x + 6.6, -6], [x - 6.6, -6]]), id);
      // Tezgâhtaki bakırlar.
      else for (const dx of [-2.4, 1.6]) row.add('bare', circle(x + dx, -2.6, 1.7), id);
    });
  },
  abbaralar(row, id) {
    block(row, -18, 0, 36, 36, { tone: 's2', side: 'L', sideW: 4, stop: id });
    windows(row, id, [-7.6, 2, 11.6], -24.6, 4, 7.4);
    row.add('void', pointedArch(-7, 0, 18, 21.6), id);
    row.add('bare', pointedArch(-1.6, 0, 7.2, 11.6), id);
  },
  'cumhuriyet-meydani'(row, id) {
    const rnd = seeded(5);
    tree(row, rnd, -15, -9, 9, id);
    tree(row, rnd, 14, -9, 10, id);
    row.add('s3', rect(-28, -12, 56, 12), id);
    row.add('edge', rect(-29.4, -14.4, 58.8, 2.6), id);
    for (let i = 0; i < 8; i++) row.add('void', roundArch(-25.4 + i * 6.7, -1.8, 4, 8), id);
  },
  'deyrulzafaran-manastiri'(row, id) {
    block(row, -27, 0, 54, 23, { tone: 's1', side: 'L', sideW: 5, stop: id, cornice: 1.8 });
    windows(row, id, [-15.6, -8.4, -1.2, 13, 20.2], -12, 3.4, 6.6);
    arches(row, id, [5.4], 0, 9, 15);
    for (const x of [-14, -5.6, 17]) row.add('shade', roundArch(x - 2.4, 0, 4.8, 8), id);
    block(row, 7, -24.6, 15, 6, { tone: 's0', stop: id, cornice: 1 });
    plainDome(row, 14.5, -31.4, 6.6, 7.4, id);
    cross(row, id, 14.5, -38, 0.86);
    block(row, -20, -24.6, 9.6, 8.6, { tone: 's2', stop: id, cornice: 1.2 });
    row.add('void', roundArch(-17.6, -25.4, 4.8, 6), id);
  },
  'dara-antik-kenti'(row, id) {
    row.add('rock', poly([[-29, 0], [-27, -13], [-20, -20], [-10, -17.4], [-3, -25], [7, -22], [14, -24], [23, -15], [27, -9], [29, 0]]), id);
    row.add('rockLight', poly([[-20, -20], [-10, -17.4], [-11, -14.4], [-20, -16.6]]), id);
    row.add('rockLight', poly([[7, -22], [14, -24], [17, -20.6], [8, -18.6]]), id);
    arches(row, id, [-17, -6, 6, 17], 0, 8, 13);
    for (const x of [-11.6, 0, 11.4]) row.add('rockShade', cut([[x, -14], [x + 0.6, -8], [x, -1]], 1.2), id);
  },
  'kiziltepe-ulu-camii'(row, id) {
    block(row, -28, 0, 56, 16, { tone: 's2', side: 'R', sideW: 4, stop: id, cornice: 1.6 });
    arches(row, id, [-21, -13, 10.6, 18.4], 0, 5.4, 10.4);
    block(row, -8, 0, 13.6, 21, { tone: 's0', side: 'R', sideW: 2, stop: id });
    arches(row, id, [-2], 0, 7.6, 15);
    row.add('s1', poly([[3, -17], [6, -21.6], [23, -21.6], [26, -17]]), id);
    ribbedDome(row, 14.5, -21.6, 8.2, 11.4, id, 7);
  },

  'mor-yakup-kilisesi'(row, id) {
    block(row, -24, 0, 46, 32, { tone: 's1', side: 'L', sideW: 4.6, stop: id, cornice: 2.2 });
    row.add('s2', poly([[-19, -19], [3, -18.6], [3, -14.6], [7, -14.6], [7, 0], [-19, 0]]), id);
    windows(row, id, [-13, -2, 8.6, 16.4], -23, 3, 5);
    row.add('edge', roundArch(-11.6, -8.6, 12, 8.6), id);
    row.add('void', roundArch(-9.6, -8.6, 8, 6.4), id);
    row.add('void', rect(-8.6, -7, 6, 7), id);
    arches(row, id, [14.6], 0, 6.4, 10);
    // Önündeki kazıdan çıkan sütunlar.
    for (const [x, h] of [[-29, 11], [26.6, 8], [32, 13]] as const) {
      row.add('boulder', rect(x - 2, -h, 4, h), id);
      row.add('boulder', rect(x - 3, -h - 2, 6, 2.2), id);
    }
  },
  'zeynel-abidin-camii'(row, id) {
    block(row, -8, 0, 36, 15, { tone: 's3', side: 'R', sideW: 3.4, stop: id, cornice: 1.6 });
    arches(row, id, [0.6, 9, 17.4], 0, 5.8, 10);
    row.add('s1', poly([[1, -16], [3.6, -20], [17.6, -20], [20, -16]]), id);
    plainDome(row, 10.6, -20, 7.8, 8.6, id);
    row.add('dome', rect(10, -33, 1.2, 5), id);
    block(row, -21, 0, 15, 20, { tone: 's2', side: 'R', sideW: 2.6, stop: id, cornice: 1.4 });
    minaret(row, -13.6, -20, 8.4, 46, { stop: id, tone: 's1', flutes: 4, balconies: [0.5, 0.84], bands: [0.05], base: { h: 4, k: 1.25 } });
  },
  'barsi-parki'(row, id) {
    const rnd = seeded(3);
    palm(row, 3, 0, 40, id);
    tree(row, rnd, -14, 0, 11, id);
    tree(row, rnd, 17, 0, 9.4, id);
    // Bank.
    row.add('cloth', rect(-5, -6.6, 13, 2.2), id);
    row.add('cloth', rect(-5, -3.8, 13, 1.8), id);
    for (const x of [-3.4, 5.4]) row.add('ink', rect(x, -2.4, 1.2, 2.8), id);
  },
  'kultur-inanc-parki'(row, id) {
    const rnd = seeded(8);
    cypress(row, -16, 0, 31, id);
    cypress(row, -7, 0, 24, id);
    tree(row, rnd, 7, 0, 10.4, id);
    tree(row, rnd, 22, 0, 7.6, id);
  },
  'cagcag-deresi'(row, id) {
    row.add('water', 'M-31 -2C-26 -4.4 -20 -1 -14 -2.6C-7 -4.6 0 -1.2 7 -2.6C14 -4.4 20 -1.4 26 -3L31 -2V5C24 6.6 18 3.6 11 5C3 6.8 -4 3.8 -11 5.2C-18 6.6 -25 4 -31 5.4z', id);
    row.add('s1', 'M-30 -19C-20 -24 -10 -26 0 -26C10 -26 20 -24 30 -19V-1H22.4V-5A8.2 8.2 0 0 0 6 -5V-1H-6V-5A8.2 8.2 0 0 0 -22.4 -5V-1H-30z', id);
    row.add('edge', 'M-31.4 -19.6C-20 -25 -10 -27.4 0 -27.4C10 -27.4 20 -25 31.4 -19.6L30.6 -17C20 -22 10 -24.2 0 -24.2C-10 -24.2 -20 -22 -30.6 -17z', id);
    for (const [x, w] of [[-19, 9], [7, 11], [-5, 7]] as const) row.add('waterLight', cut([[x, 2.6], [x + w / 2, 1.8], [x + w, 2.6]], 1.3), id);
  },
  'kacakcilar-carsisi'(row, id) {
    for (const [x, w, h, tone] of [[-28, 18, 27, 's0'], [-10, 18, 22, 's2'], [8, 20, 31, 's1']] as const) {
      block(row, x, 0, w, h, { tone, side: 'L', sideW: 1.8, stop: id });
      windows(row, id, [x + w * 0.36, x + w * 0.72], -h + 11.4, 3.6, 6.4);
      row.add('void', rect(x + 3, -10, w - 5, 10), id);
      row.add('cloth', poly([[x + 1.8, -12.6], [x + w - 0.6, -12.6], [x + w + 1, -7.4], [x + 0.2, -7.4]]), id);
      for (let i = 0; i < 3; i++) row.add('bare', circle(x + 5.6 + i * 4, -2.4, 1.5), id);
    }
  },
  'guzel-ticaret'(row, id) {
    block(row, -17, 0, 34, 27, { tone: 's3', side: 'L', sideW: 2.6, stop: id });
    row.add('window', rect(-12, -14.4, 25, 14.4), id);
    row.add('cloth', poly([[-14, -20.6], [15.6, -20.6], [17.4, -14], [-15.8, -14]]), id);
    row.add('bare', rect(-9.6, -5.4, 12, 1.1), id);
    // Vitrinde çay bardakları.
    for (const x of [-8.4, -4.6, -0.8]) row.add('bare', poly([[x, -10.6], [x + 2.8, -10.6], [x + 2.1, -8.4], [x + 2.6, -6], [x + 0.2, -6], [x + 0.7, -8.4]]), id);
    row.add('void', rect(5.4, -12, 6, 12), id);
  },
  beyazsu(row, id, front) {
    row.add('slope', 'M-30 0C-27 -12 -22 -22 -14 -25C-9 -26.6 -4 -20 0 -13C4 -21 9 -30 16 -29C23 -28 28 -14 31 0z', id);
    row.add('water', 'M-1.6 -14C3 -11 5 -9 1 -6.4C-3 -4 -8 -2.4 -8.6 0.6H9C8.6 -2 11 -4 11.6 -7C12 -10.6 5 -12 1.6 -14z', id);
    for (const [x, w] of [[-3, 6], [1, 6]] as const) row.add('waterLight', cut([[x, -2.4], [x + w / 2, -3], [x + w, -2.4]], 1.1), id);
    // Suyun iki yanındaki kavaklar.
    const poplars = front();
    for (const [x, y, h] of [[-22, 0, 17], [-15.4, 1, 21], [15.6, 1, 22], [22.4, 0.4, 17]] as const) cypress(poplars, x, y, h, id);
  },

  'mor-evgin-manastiri'(row, id, front) {
    // İzlâ'nın kayalığı ve içindeki keşiş mağaraları.
    row.add('rock', poly([[-34, 0], [-33, -14], [-28, -27], [-20, -35], [-10, -32], [1, -41], [12, -37], [21, -39], [29, -27], [34, -13], [35, 0]]), id);
    row.add('rockLight', poly([[-20, -35], [-10, -32], [-12, -28.4], [-22, -30]]), id);
    row.add('rockLight', poly([[1, -41], [12, -37], [10, -33], [0, -36]]), id);
    for (const [x, y, l] of [[-29.6, -19, 9], [-4, -32, 6], [16.4, -33, 6], [30, -20, 9]] as const) row.add('rockShade', cut([[x, y], [x + 0.9, y + l / 2], [x, y + l]], 1.3), id);
    for (const [x, y] of [[-25, -17.6], [-16, -21], [5, -29.6]] as const) row.add('void', roundArch(x - 2.3, y, 4.6, 6), id);
    const church = front();
    block(church, -9, 0, 26, 18.4, { tone: 's1', side: 'R', sideW: 3.4, stop: id, cornice: 0 });
    church.add('dome', poly([[-11.4, -18], [-7, -26.6], [15, -26.6], [19.4, -18]]), id);
    for (const x of [-4.6, 1.2, 7, 12.8]) church.add('domeRib', poly([[x - 0.4, -26.2], [x + 0.4, -26.2], [x + (x - 4) * 0.2 + 0.5, -18.4], [x + (x - 4) * 0.2 - 0.5, -18.4]]), id);
    windows(church, id, [-1.4, 5.2, 11.4], -8.4, 2.8, 5.4);
    const yard = front();
    block(yard, -28, 0, 25, 11, { tone: 's3', side: 'R', sideW: 2.6, stop: id });
    for (const x of [-23.4, -16.4, -9.4]) yard.add('void', roundArch(x - 2.3, 0, 4.6, 7.4), id);
    // Ovaya bakan çan kemeri.
    yard.add('s0', roundArch(18.4, 0, 12, 19.4), id);
    yard.add('void', roundArch(21.2, -2.6, 6.4, 12.6), id);
    yard.add('bare', poly([[23.2, -10.4], [25.6, -10.4], [26.8, -5.4], [22, -5.4]]), id);
    // Kırmızı kayanın önünde seçilsin diye haç açık renktir.
    yard.add('bare', rect(23.6, -26.8, 1.7, 8), id);
    yard.add('bare', rect(21.8, -24.8, 5.3, 1.7), id);
  },
  'girnavaz-hoyugu'(row, id, front) {
    row.add('plain', 'M-38 0C-33 -8 -25 -16 -13 -18.6C-4 -20.4 6 -20.2 14 -18C25 -15 33 -7.4 38 0z', id);
    // Üst üste yerleşimlerin izi.
    for (const [y, l, r] of [[-13.4, -19, 20], [-8.4, -25, 26], [-3.6, -30, 31]] as const) row.add('plainDark', cut([[l, y + 1.6], [l * 0.4, y - 0.5], [r * 0.3, y - 0.8], [r, y + 1.4]], 2.3), id);
    // Tepede, sundurmanın altında Mir Osman ile kız kardeşi Zeyneb'in mezarları.
    const graves = front();
    for (const x of [-12, -4.6, 5.4, 12.6]) graves.add('trunk', rect(x - 0.6, -31, 1.2, 12.6), id);
    graves.add('water', poly([[-9.6, -18.4], [-9.6, -23.2], [-1.2, -23.6], [-1.2, -18.8]]), id);
    graves.add('water', poly([[1.6, -18.8], [1.6, -24], [10.4, -23.4], [10.4, -18.2]]), id);
    graves.add('dome', poly([[-16, -30.4], [-15, -33], [16.4, -34.4], [17, -31.4]]), id);
    const rnd = seeded(14);
    const garden = front();
    for (const [x, r] of [[-31, 7], [-21, 5.2], [22, 5.4], [32, 6.6]] as const) tree(garden, rnd, x, 1.4, r, id);
  },
  kalecik(row, id, front) {
    const rnd = seeded(33);
    row.add('rock', poly([[-37, 0], [-32, -8], [-25, -12], [-19, -19], [-10, -23], [9, -24], [17, -19], [24, -12], [32, -7], [38, 0]]), id);
    for (const [x, y, l] of [[-28, -8, 6], [-19, -7, 6], [-6, -5, 5], [9, -5, 5], [20, -7, 6], [29, -5, 4]] as const) row.add('rockShade', cut([[x, y], [x + 1, y + l / 2], [x, y + l]], 1.4), id);
    row.add('rockLight', poly([[-32, -8], [-25, -12], [-23, -9], [-31, -5]]), id);
    // Kale gibi birbirine yaslanan evler.
    const terrace = (from: number, to: number, y: number, h: number) => {
      const houses = front();
      for (let x = from; x < to - 5; ) {
        const w = Math.min(9 + rnd() * 5, to - x);
        const tall = h - 1.6 + rnd() * 5;
        block(houses, x, y, w, tall, { tone: (['s0', 's1', 's2', 's3'] as const)[Math.floor(rnd() * 4)], side: x < 0 ? 'R' : 'L', sideW: 1.8, stop: id, cornice: 1.1 });
        const count = Math.max(1, Math.floor((w - 2) / 5));
        windows(houses, id, Array.from({ length: count }, (_, i) => x + 1.4 + ((w - 3) / count) * (i + 0.5)), y - tall * 0.42, 2.6, 4.4);
        x += w + 0.3;
      }
    };
    terrace(-13, 13, -22, 13);
    terrace(-21, 21, -13, 9.4);
    terrace(-13, 31, -5, 7.6);
  },
  'nusaybin-suriye-siniri'(row, id, front) {
    // Gertrude Bell'in 1911'de fotoğrafladığı beş sütun.
    const column = (x: number, w: number, h: number, capital = 0) => {
      row.add('s1', poly([[x - w / 2, 0], [x - w * 0.42, -h], [x + w * 0.42, -h], [x + w / 2, 0]]), id);
      row.add('sideR', poly([[x + w * 0.14, 0], [x + w * 0.12, -h], [x + w * 0.42, -h], [x + w / 2, 0]]), id);
      if (capital) row.add('s2', poly([[x - w * 0.46, -h], [x - w * 0.8, -h - capital], [x + w * 0.8, -h - capital], [x + w * 0.46, -h]]), id);
      row.add('edge', rect(x - w * (capital ? 0.86 : 0.6), -h - capital - 1.2, w * (capital ? 1.72 : 1.2), 1.7), id);
    };
    column(-26, 9, 30);
    column(-9.4, 7, 28, 7);
    column(3.4, 4.4, 23);
    column(13.4, 6, 26, 6);
    column(29, 6.6, 26, 6);
    row.add('s0', rect(9.6, -39.4, 24, 6.2), id);
    // Önündeki tel örgü.
    const wire = front();
    for (const x of [-35, -18, -1, 16, 36]) wire.add('ink', rect(x - 0.6, -10, 1.2, 11.4), id);
    for (const y of [-8, -4]) {
      wire.add('ink', cut([[-37, y], [-10, y + 0.7], [14, y - 0.2], [38, y + 0.3]], 0.9), id);
      for (let x = -31; x < 36; x += 7.4) wire.add('ink', `${cut([[x - 1.2, y - 1.5], [x + 1.2, y + 1.9]], 0.7)}${cut([[x + 1.2, y - 1.5], [x - 1.2, y + 1.9]], 0.7)}`, id);
    }
  },

  /** Yöre görünüşünde şehrin kendisi: kaya, kademe kademe evler, minare ve kubbe. */
  mardin(row, id, front) {
    const rnd = seeded(47);
    const crest: [number, number][] = [[-43, -36], [-38, -48], [-27, -53], [-12, -50], [2, -55], [16, -53], [30, -50], [40, -45], [44, -36]];
    row.add('rock', poly([[-47, -26], ...crest, [47, -26]]), id);
    for (let x = -39; x < 40; x += 5 + rnd() * 3) {
      const y = -47 + Math.abs(x) * 0.13;
      row.add(rnd() < 0.6 ? 'rockShade' : 'rockLight', poly([[x, y], [x + 2.6, y + 1.4], [x + 1.6, y + 11], [x, y + 8]]), id);
    }
    for (const [x, w, y] of [[-32, 14, -50], [-3, 22, -52]] as const) {
      const teeth = Math.round(w / 4.6);
      const crown = Array.from({ length: teeth }, (_, i) => [[x + (w / teeth) * i, y - 7], [x + (w / teeth) * (i + 0.55), y - 7], [x + (w / teeth) * (i + 0.55), y - 4.4], [x + (w / teeth) * (i + 1), y - 4.4]] as [number, number][]).flat();
      row.add('s2', poly([[x, y + 3], ...crown, [x + w, y + 3]]), id);
    }
    const terrace = (x0: number, w: number, y: number, h: number) => {
      const houses = front();
      for (let x = x0; x < x0 + w - 5; ) {
        const bw = Math.min(12 + rnd() * 8, x0 + w - x);
        const bh = h - 2 + rnd() * 5;
        block(houses, x, y, bw, bh, { tone: (['s0', 's1', 's2', 's3'] as const)[Math.floor(rnd() * 4)], side: x < 0 ? 'R' : 'L', sideW: 2, stop: id, cornice: 1.2 });
        const n = Math.max(1, Math.floor((bw - 4) / 5));
        windows(houses, id, Array.from({ length: n }, (_, i) => x + 2 + ((bw - 4) / n) * (i + 0.5)), y - bh * 0.36, 2.8, 5);
        x += bw + 0.4;
      }
    };
    terrace(-44, 88, -24, 11);
    const landmark = front();
    // Süryani kilisesinin çan kulesi, minarenin komşusu.
    block(landmark, -40, -12, 9.4, 25, { tone: 's0', side: 'R', sideW: 2, stop: id, cornice: 1.2 });
    landmark.add('void', roundArch(-38, -27, 4.6, 7.4), id);
    plainDome(landmark, -35.4, -38, 4.6, 5.4, id);
    cross(landmark, id, -35.4, -43, 0.94);
    minaret(landmark, -17, -12, 7.4, 48, { stop: id, tone: 's1', balconies: [0.78], bands: [0.4], base: { h: 12, k: 1.4 }, cap: 'ribbed' });
    block(landmark, 8, -12, 26, 12, { tone: 's3', stop: id });
    ribbedDome(landmark, 21, -25, 9.4, 12.6, id, 7);
    terrace(-50, 100, -11, 11);
    terrace(-54, 108, 0, 10);
  },
  nusaybin(row, id) {
    const rnd = seeded(21);
    palm(row, -44, -4, 34, id);
    tree(row, rnd, 45, -4, 11, id);
    block(row, -8, -4, 38, 27, { tone: 's1', side: 'L', sideW: 4, stop: id, cornice: 2 });
    windows(row, id, [2, 11, 20], -19, 3, 5);
    row.add('void', roundArch(3, -4, 8, 13), id);
    arches(row, id, [21.4], -4, 6, 10);
    block(row, -36, -4, 25, 13, { tone: 's3', side: 'R', sideW: 2.4, stop: id });
    arches(row, id, [-17, -24], -4, 5, 8.6);
    plainDome(row, -19.6, -18, 6.4, 7, id);
    minaret(row, -32.6, -4, 8.6, 62, { stop: id, tone: 's1', flutes: 4, balconies: [0.56, 0.84], bands: [0.12], base: { h: 16, k: 1.4 } });
    row.add('water', 'M-56 -1C-46 -4 -36 0 -24 -2C-10 -4.4 2 -0.6 14 -2.4C28 -4.4 40 -1 56 -3V6C42 8 30 4.6 16 6.4C2 8 -12 4.6 -26 6.4C-38 8 -48 5 -56 6.6z', id);
    for (const [x, w] of [[-38, 12], [-8, 14], [22, 12]] as const) row.add('waterLight', cut([[x, 2.8], [x + w / 2, 1.8], [x + w, 2.8]], 1.4), id);
  },
};
