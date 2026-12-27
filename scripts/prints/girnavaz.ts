import { cut, person, pigeons, poly, rect, Row, seeded, tree, tuft, type Shape } from './shapes.ts';

/**
 * Gırnavaz Höyüğü, güneyindeki tarlalardan. Özgürce kullanılabilen bir fotoğrafı bulunmadığı için
 * yer sayfasında bu resim durur; biçimi arkeologların 2001'de aynı yerden çektiği fotoğraftandır.
 */
const W = 400;
const H = 300;

/** Tepede, sundurmanın altında yan yana iki mezar: Mir Osman ile kız kardeşi Zeyneb. */
function graves(row: Row, id: string) {
  for (const [x, y] of [[166, 158], [190, 157], [214, 156.6], [240, 157]] as const) row.add('trunk', rect(x - 0.9, y - 31, 1.8, 31), id);
  row.add('water', poly([[171, 157.6], [171, 144.4], [186, 143.6], [200, 144.2], [200, 156.8]]), id);
  row.add('water', poly([[205, 156.8], [205, 142.6], [220, 142], [235, 143], [235, 157]]), id);
  row.add('shade', cut([[171, 147.6], [186, 146.8], [200, 147.4]], 0.8), id);
  row.add('shade', cut([[205, 146], [220, 145.2], [235, 146]], 0.8), id);
  row.add('dome', poly([[154, 129.4], [157, 123.6], [250, 119.4], [254, 125.4]]), id);
  for (let x = 163; x < 250; x += 7.4) row.add('domeRib', poly([[x, 124.4 - (x - 157) * 0.045], [x + 0.9, 124.3 - (x - 157) * 0.045], [x + 0.6, 129 - (x - 154) * 0.04], [x - 0.3, 129 - (x - 154) * 0.04]]), id);
}

export function girnavazScene(): { width: number; height: number; shapes: Shape[] } {
  const id = 'girnavaz-hoyugu';
  const rnd = seeded(46);

  const far = new Row(0.42);
  far.add('ridgeFar', 'M-40 138C20 118 66 112 124 122C188 132 236 112 300 100C352 91 400 97 440 106V320H-40z');

  // İzlâ'nın kat kat etekleri; aralarından Çağ Çağ ovaya çıkar.
  const slopes = new Row(0.26);
  for (const ridge of [
    [[-20, 176], [26, 158], [70, 148], [112, 150], [140, 162], [156, 184]],
    [[236, 186], [258, 160], [290, 140], [332, 134], [376, 140], [424, 156]],
  ] as [number, number][][]) {
    const last = ridge[ridge.length - 1];
    slopes.add('slope', poly([...ridge, [last[0], 260], [ridge[0][0], 260]]));
    for (let band = 1; band < 6; band++) {
      const run = ridge.slice(rnd() < 0.5 ? 0 : 1, ridge.length - 1).map(([x, y]) => [x + (rnd() - 0.5) * 8, y + band * 8.4 + (rnd() - 0.5) * 2.4] as [number, number]);
      slopes.add(band % 3 === 0 ? 'rockLight' : 'rockShade', cut(run, 1.9));
    }
  }

  const hill = new Row(0.03);
  hill.add('plain', 'M20 236C44 208 80 178 130 165C164 156.4 214 155 254 163C306 174 350 206 382 236z', id);
  // Üst üste kurulmuş yerleşimlerin izi.
  for (const [y, l, r] of [[173, 116, 280], [183, 94, 308], [194, 78, 328], [206, 60, 346], [218, 44, 362]] as const) {
    let x = l + rnd() * 10;
    while (x < r - 16) {
      const w = 26 + rnd() * 52;
      const end = Math.min(r, x + w);
      hill.add('plainDark', cut([[x, y + rnd() * 2], [x + (end - x) * 0.35, y - 1.2], [x + (end - x) * 0.7, y - 0.6 + rnd()], [end, y + 1.4]], 2.8), id);
      x = end + 6 + rnd() * 22;
    }
  }
  // Kuru otlar ve toprağın kalem izleri; patikanın üstüne düşmez.
  const onPath = (x: number, y: number) => Math.abs(x - (226 + Math.sin((y - 160) / 13) * 13)) < 9;
  for (let i = 0; i < 74; i++) {
    const x = 62 + rnd() * 284;
    const y = 172 + rnd() * 54;
    // Tepenin kenarından taşmasın.
    if (onPath(x, y) || Math.abs(x - 202) > 58 + (y - 160) * 1.9) continue;
    if (rnd() < 0.5) tuft(hill, rnd, x, y, 2.6 + rnd() * 2.4);
    else hill.add('ink', cut([[x, y], [x + 4 + rnd() * 3, y - 0.8], [x + 9 + rnd() * 9, y + 0.8]], 0.85), id);
  }
  // Tepeye kıvrılarak çıkan patika.
  hill.add('bare', 'M233 238C243 228 246 219 232 212C218 205 214 198 226 190C238 182 236 174 222 168C218 166 217 163 218 160.4L222 160.4C222 163 224 164.6 228 166.6C244 174 246 184 233 193C224 199 226 202 238 208C254 216 253 228 242 238z', id);

  const top = new Row(0);
  graves(top, id);
  const people = new Row(0);
  person(people, 227, 203, 0.86, 1);
  person(people, 218, 206, 0.8, 1);

  const field = new Row(0);
  field.add('field', 'M-20 238C70 232 150 236 214 237C290 238 350 233 420 238V320H-20z');
  for (let i = -16; i < 34; i++) {
    const x = 200 + i * 9;
    field.add('ink', cut([[x, 244 + rnd() * 3], [200 + i * 14, 266], [200 + i * 25, 302]], 1.1));
  }

  const trees = new Row(0);
  for (let x = -6; x < 412; x += 12 + rnd() * 9) {
    // Patikanın ağzı açık kalır.
    if (x > 222 && x < 254) continue;
    tree(trees, rnd, x, 241 + rnd() * 4, 7 + rnd() * 6.4);
  }

  const sky = new Row(0);
  pigeons(sky, rnd, 92, 66, 11, 30);

  return { width: W, height: H, shapes: [far, slopes, hill, top, people, field, trees, sky].flatMap((r) => r.shapes()) };
}
