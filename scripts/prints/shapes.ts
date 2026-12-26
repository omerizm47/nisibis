/**
 * Kalıpların yapı taşları. Bu klasör uygulamaya girmez: press.mjs buradaki çizimleri
 * basar, uygulama basılmış resimleri kullanır.
 */

export type Material =
  | 'ridgeFar'
  | 'ridgeNear'
  | 'slope'
  | 'rock'
  | 'rockLight'
  | 'rockShade'
  | 's0'
  | 's1'
  | 's2'
  | 's3'
  | 'sideL'
  | 'sideR'
  | 'edge'
  | 'shade'
  | 'void'
  | 'window'
  | 'dome'
  | 'domeRib'
  | 'tree'
  | 'treeLight'
  | 'trunk'
  | 'plain'
  | 'plainDark'
  | 'field'
  | 'water'
  | 'waterLight'
  | 'boulder'
  | 'cloth'
  /** Mürekkeple basılan ince iz: ot, karık, kuş, ip. */
  | 'ink'
  /** Boyanmamış bez: yatak, çamaşır, uçurtma. */
  | 'bare';

export interface Shape {
  m: Material;
  d: string;
  /** Şekil bir durağa aitse kimliği; durak ziyaret edilince ışıklanır. */
  stop?: string;
  /** Durağın kendisi mi, yoksa mahallesindeki bir evin parçası mı? */
  landmark: boolean;
  /** 0 = önde ve net, 1 = tamamen pusun içinde. */
  haze: number;
  /** Yalnızca gündüz ya da yalnızca gece görülen ayrıntı. */
  when?: When;
}

export type When = 'day' | 'night';

export interface SceneLayer {
  /** Yatay kaydırmada ne kadar geride kaldığı: 0 sabit, 1 önde. */
  depth: number;
  shapes: Shape[];
}

export interface Scene {
  width: number;
  height: number;
  layers: SceneLayer[];
  /** Durakların çizim üzerindeki yeri. Sıra batıdan doğuya, gerçek boylama göre. */
  stops: Record<string, { x: number; y: number }>;
}

/** Aynı satırda malzemelerin üst üste binme sırası. */
const ORDER: Material[] = [
  'ridgeFar', 'ridgeNear', 'slope', 'rock', 'rockLight', 'rockShade',
  'plain', 'plainDark', 'field', 'water', 'waterLight',
  's0', 's1', 's2', 's3', 'dome', 'domeRib', 'sideL', 'sideR', 'shade', 'edge',
  'void', 'cloth', 'window', 'boulder', 'trunk', 'tree', 'treeLight', 'bare', 'ink',
];

interface Bucket {
  m: Material;
  stop?: string;
  /** Durağın kendisi değil, mahallesindeki bir evin parçası. */
  house: boolean;
  when?: When;
  parts: string[];
}

/** Bir derinlik satırındaki şekilleri malzemeye göre tek path'te toplar. */
export class Row {
  private buckets = new Map<string, Bucket>();
  private haze: number;

  constructor(haze = 0) {
    this.haze = haze;
  }

  add(m: Material, d: string, stop?: string, house = false, when?: When): this {
    const key = `${stop ?? ''}|${m}|${house}|${when ?? ''}`;
    const bucket = this.buckets.get(key);
    if (bucket) bucket.parts.push(d);
    else this.buckets.set(key, { m, stop, house, when, parts: [d] });
    return this;
  }

  /** Önce evler, sonra duraklar; her biri kendi içinde malzeme sırasıyla. Duraklar pustan öne çıkar. */
  shapes(): Shape[] {
    const isLandmark = (b: Bucket) => Number(!!b.stop && !b.house);
    return [...this.buckets.values()]
      .sort((a, b) => isLandmark(a) - isLandmark(b) || ORDER.indexOf(a.m) - ORDER.indexOf(b.m))
      .map((b) => ({ m: b.m, stop: b.stop, landmark: !!isLandmark(b), when: b.when, d: b.parts.join(''), haze: isLandmark(b) ? this.haze * 0.35 : this.haze }));
  }
}

/** Her açılışta aynı şehri çizen, tohumlu rastgele sayı üreteci. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n = (v: number) => String(Math.round(v * 10) / 10);

export function rect(x: number, y: number, w: number, h: number): string {
  return `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`;
}

export function poly(points: readonly (readonly [number, number])[]): string {
  return `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}z`;
}

/** Artuklu tarzı hafif sivri kemer açıklığı. `yb` taban çizgisidir. */
export function pointedArch(x: number, yb: number, w: number, h: number): string {
  const spring = yb - h + w * 0.68;
  const top = yb - h;
  return (
    `M${n(x)} ${n(yb)}V${n(spring)}` +
    `C${n(x)} ${n(spring - w * 0.38)} ${n(x + w * 0.24)} ${n(top + w * 0.12)} ${n(x + w / 2)} ${n(top)}` +
    `C${n(x + w * 0.76)} ${n(top + w * 0.12)} ${n(x + w)} ${n(spring - w * 0.38)} ${n(x + w)} ${n(spring)}` +
    `V${n(yb)}z`
  );
}

/** Yarım daire kemerli açıklık (pencere, kapı). */
export function roundArch(x: number, yb: number, w: number, h: number): string {
  const r = w / 2;
  return `M${n(x)} ${n(yb)}V${n(yb - h + r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + w)} ${n(yb - h + r)}V${n(yb)}z`;
}

export function circle(cx: number, cy: number, r: number): string {
  return `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0z`;
}

/** Kubbe yüzeyinden, tepeden tabana inen bir dilim. s1 ve s2: -1 (sol) .. 1 (sağ). */
function domeSlice(cx: number, yb: number, r: number, h: number, s1: number, s2: number): string {
  const a = cx + s1 * r;
  const a2 = cx + s1 * r * 0.62;
  const b = cx + s2 * r;
  const b2 = cx + s2 * r * 0.62;
  return (
    `M${n(a)} ${n(yb)}C${n(a)} ${n(yb - h * 0.56)} ${n(a2)} ${n(yb - h * 0.9)} ${n(cx)} ${n(yb - h)}` +
    `C${n(b2)} ${n(yb - h * 0.9)} ${n(b)} ${n(yb - h * 0.56)} ${n(b)} ${n(yb)}z`
  );
}

/** Mardin'in kaburgalı kubbesi: gövde ve kaburga gölgeleri. */
export function ribbedDome(row: Row, cx: number, yb: number, r: number, h: number, stop?: string, ribs = 11) {
  row.add('dome', domeSlice(cx, yb, r, h, -1, 1), stop);
  for (let i = 0; i < ribs; i++) {
    const a = -Math.PI / 2 + ((i + 0.5) / ribs) * Math.PI;
    const half = Math.PI / ribs / 4.4;
    row.add('domeRib', domeSlice(cx, yb, r, h, Math.sin(a - half), Math.sin(a + half)), stop);
  }
  row.add('sideL', domeSlice(cx, yb, r, h, -1, -0.86), stop);
  row.add('sideR', domeSlice(cx, yb, r, h, 0.86, 1), stop);
  row.add('dome', rect(cx - 0.9, yb - h - r * 0.28, 1.8, r * 0.3), stop);
}

/** Düz kubbe (kaburgasız). */
export function plainDome(row: Row, cx: number, yb: number, r: number, h: number, stop?: string) {
  row.add('dome', domeSlice(cx, yb, r, h, -1, 1), stop);
  row.add('sideL', domeSlice(cx, yb, r, h, -1, -0.72), stop);
  row.add('sideR', domeSlice(cx, yb, r, h, 0.72, 1), stop);
}

export type Tone = 's0' | 's1' | 's2' | 's3';

export interface BlockOptions {
  tone?: Tone;
  /** Bakana dönük yan yüz: şehrin solundaki evler sağ, sağındakiler sol yüzünü gösterir. */
  side?: 'L' | 'R';
  sideW?: number;
  stop?: string;
  cornice?: number;
}

/** Tek taş blok: ön yüz, yana dönen yüz ve damın ışık alan kenarı. */
export function block(row: Row, x: number, yb: number, w: number, h: number, o: BlockOptions = {}) {
  const { tone = 's1', side, sideW = 0, stop, cornice = 1.4 } = o;
  row.add(tone, rect(x, yb - h, w, h), stop);
  if (side && sideW > 0) {
    row.add(side === 'L' ? 'sideL' : 'sideR', rect(side === 'L' ? x : x + w - sideW, yb - h, sideW, h), stop);
  }
  if (cornice > 0) {
    row.add('edge', rect(x - 0.8, yb - h - cornice, w + 1.6, cornice), stop);
    row.add('shade', rect(x, yb - h, w, cornice * 0.8), stop);
  }
}

export interface MinaretOptions {
  stop?: string;
  tone?: Tone;
  /** Şerefelerin gövde yüksekliğine oranla yeri (0 taban, 1 tepe). */
  balconies?: number[];
  /** Kaide yüksekliği ve genişlik çarpanı. */
  base?: { h: number; k: number };
  flutes?: number;
  bands?: number[];
  cap?: 'onion' | 'ribbed';
}

/** Taş minare: kaide, yivli gövde, şerefeler ve külah. */
export function minaret(row: Row, cx: number, yb: number, w: number, h: number, o: MinaretOptions = {}) {
  const { stop, tone = 's1', balconies = [0.8], base = { h: h * 0.16, k: 1.35 }, flutes = 0, bands = [], cap = 'onion' } = o;
  const bw = w * base.k;
  block(row, cx - bw / 2, yb, bw, base.h, { tone, stop, side: 'R', sideW: bw * 0.18, cornice: 1.2 });
  row.add('sideL', rect(cx - bw / 2, yb - base.h, bw * 0.18, base.h), stop);

  const y0 = yb - base.h;
  const y1 = yb - h;
  const wt = w * 0.86;
  const strip = (s1: number, s2: number) =>
    poly([[cx + s1 * w, y0], [cx + s1 * wt, y1], [cx + s2 * wt, y1], [cx + s2 * w, y0]]);
  row.add(tone, strip(-0.5, 0.5), stop);
  row.add('sideL', strip(-0.5, -0.27), stop);
  row.add('sideR', strip(0.27, 0.5), stop);
  for (let i = 1; i < flutes; i++) {
    const s = -0.5 + i / flutes;
    row.add('shade', strip(s - 0.3 / w, s + 0.3 / w), stop);
  }
  for (const b of bands) {
    const y = y0 + (y1 - y0) * b;
    row.add('edge', rect(cx - w / 2 - 0.4, y - 1.1, w + 0.8, 1.1), stop);
    row.add('shade', rect(cx - w / 2, y, w, 0.9), stop);
  }
  for (const b of balconies) {
    const y = y0 + (y1 - y0) * b;
    const out = w * 0.36;
    row.add('shade', poly([[cx - w / 2, y + w * 0.5], [cx - w / 2 - out, y], [cx + w / 2 + out, y], [cx + w / 2, y + w * 0.5]]), stop);
    row.add('edge', rect(cx - w / 2 - out, y - w * 0.13, w + out * 2, w * 0.15), stop);
    row.add('shade', rect(cx - w / 2 - out, y - w * 0.42, w + out * 2, 0.7), stop);
  }
  const ch = w * 1.02;
  if (cap === 'ribbed') ribbedDome(row, cx, y1, wt * 0.54, ch, stop, 5);
  else plainDome(row, cx, y1, wt * 0.52, ch, stop);
  row.add('dome', rect(cx - 0.5, y1 - ch - w * 0.55, 1, w * 0.6), stop);
}

/** Yaprak kümesi: kenarı küçük yaylarla kabaran elips. */
function foliage(rnd: () => number, cx: number, cy: number, rx: number, ry: number): string {
  const count = Math.max(7, Math.min(13, Math.round(5 + rx * 0.7)));
  const pts = Array.from({ length: count }, (_, i) => {
    const a = ((i + (rnd() - 0.5) * 0.5) / count) * Math.PI * 2;
    const k = 0.88 + rnd() * 0.2;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as const;
  });
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 1; i <= count; i++) {
    const [x0, y0] = pts[i - 1];
    const [x, y] = pts[i % count];
    const r = Math.hypot(x - x0, y - y0) * 0.6;
    d += `A${n(r)} ${n(r)} 0 0 1 ${n(x)} ${n(y)}`;
  }
  return `${d}z`;
}

/** Geniş taçlı ağaç: koyu bir taç ve üstünde güneş alan daha küçük bir küme. */
export function tree(row: Row, rnd: () => number, cx: number, yb: number, r: number, stop?: string) {
  row.add('trunk', poly([[cx - r * 0.09, yb], [cx - r * 0.06, yb - r], [cx + r * 0.06, yb - r], [cx + r * 0.09, yb]]), stop);
  const cy = yb - r * 1.28;
  row.add('tree', foliage(rnd, cx, cy, r, r * 0.86), stop);
  if (r < 4) return;
  row.add('treeLight', foliage(rnd, cx - r * 0.24, cy - r * 0.34, r * 0.4, r * 0.24), stop);
  // Yaprakların kalem izleri, gölge tarafında sıklaşır.
  for (let i = 0; i < Math.round(r * 0.9); i++) {
    const a = -0.5 + rnd() * 2.6;
    const d = r * (0.3 + rnd() * 0.5);
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d * 0.8;
    row.add('shade', cut([[x - r * 0.12, y - r * 0.05], [x, y + r * 0.05], [x + r * 0.13, y - r * 0.04]], 0.75), stop);
  }
}
/** Servi. */
export function cypress(row: Row, cx: number, yb: number, h: number, stop?: string) {
  const w = h * 0.2;
  row.add(
    'tree',
    `M${n(cx)} ${n(yb - h)}C${n(cx + w * 0.9)} ${n(yb - h * 0.62)} ${n(cx + w)} ${n(yb - h * 0.2)} ${n(cx + w * 0.4)} ${n(yb)}` +
      `H${n(cx - w * 0.4)}C${n(cx - w)} ${n(yb - h * 0.2)} ${n(cx - w * 0.9)} ${n(yb - h * 0.62)} ${n(cx)} ${n(yb - h)}z`,
  );
}

/** Hurma: ince gövde ve yelpaze yapraklar. */
export function palm(row: Row, cx: number, yb: number, h: number, stop?: string) {
  row.add('trunk', poly([[cx - h * 0.035, yb], [cx - h * 0.02, yb - h * 0.72], [cx + h * 0.02, yb - h * 0.72], [cx + h * 0.035, yb]]), stop);
  const cy = yb - h * 0.72;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    const l = h * (0.3 + 0.05 * Math.sin(i * 2.1));
    const ex = cx + Math.cos(a) * l;
    const ey = cy + Math.sin(a) * l * 0.82 + Math.abs(Math.cos(a)) * h * 0.12;
    const mx = cx + Math.cos(a) * l * 0.55;
    const my = cy + Math.sin(a) * l * 0.95;
    row.add(
      i % 3 === 1 ? 'treeLight' : 'tree',
      `M${n(cx)} ${n(cy)}Q${n(mx)} ${n(my - h * 0.05)} ${n(ex)} ${n(ey)}Q${n(mx)} ${n(my + h * 0.035)} ${n(cx)} ${n(cy)}z`,
    );
  }
}

/** Oyma kaleminin izi: ucu ince başlar, ortada kalınlaşır, yine incelir. */
export function cut(points: readonly (readonly [number, number])[], w: number): string {
  const up: [number, number][] = [];
  const down: [number, number][] = [];
  points.forEach(([x, y], i) => {
    const [px, py] = points[Math.max(0, i - 1)];
    const [qx, qy] = points[Math.min(points.length - 1, i + 1)];
    const l = Math.hypot(qx - px, qy - py) || 1;
    const half = (w / 2) * (0.25 + 0.75 * Math.sin((Math.PI * (i + 0.35)) / (points.length - 0.3)));
    up.push([x - ((qy - py) / l) * half, y + ((qx - px) / l) * half]);
    down.push([x + ((qy - py) / l) * half, y - ((qx - px) / l) * half]);
  });
  return poly([...up, ...down.reverse()]);
}

/** Yaz geceleri damda uyunan taht: ayaklı sedir, yatak ve cibinlik direkleri. */
export function taht(row: Row, x: number, yb: number, k: number) {
  const w = 11 * k;
  const h = 3.6 * k;
  row.add('bare', rect(x, yb - h - 1.9 * k, w, 1.9 * k));
  row.add('cloth', rect(x + w * 0.74, yb - h - 2.5 * k, w * 0.24, 1.5 * k));
  row.add('ink', rect(x - 0.4 * k, yb - h, w + 0.8 * k, 0.9 * k));
  for (const s of [0.04, 0.92]) row.add('ink', rect(x + w * s, yb - h, 0.6 * k, h));
  for (const s of [-0.02, 0.98]) row.add('ink', rect(x + w * s, yb - h - 8 * k, 0.5 * k, 8 * k));
  row.add('ink', cut([[x - 0.6 * k, yb - h - 7.9 * k], [x + w * 0.5, yb - h - 6.9 * k], [x + w + 0.8 * k, yb - h - 7.9 * k]], 0.9 * k));
  // Gece yatakta biri var: yorganın altında bir tümsek, yastıkta bir baş.
  row.add('cloth', `M${x + w * 0.02} ${yb - h - 1.6 * k}q${w * 0.2} ${-3 * k} ${w * 0.36} ${-1.4 * k}q${w * 0.2} ${-0.8 * k} ${w * 0.34} ${1.4 * k}z`, undefined, false, 'night');
  row.add('ink', circle(x + w * 0.84, yb - h - 3.1 * k, 0.95 * k), undefined, false, 'night');
}

/** İki direk arasına gerilmiş çamaşır. */
export function laundry(row: Row, rnd: () => number, x: number, yb: number, w: number, k: number) {
  const top = yb - 8.5 * k;
  row.add('ink', rect(x, top, 0.6 * k, 8.5 * k));
  row.add('ink', rect(x + w, top, 0.6 * k, 8.5 * k));
  row.add('ink', cut([[x, top + 0.4 * k], [x + w / 2, top + 1.5 * k], [x + w, top + 0.4 * k]], 0.7 * k));
  let at = x + 1.6 * k;
  while (at < x + w - 3 * k) {
    const pw = (2 + rnd() * 2.2) * k;
    const ph = (2.8 + rnd() * 2.4) * k;
    row.add(rnd() < 0.4 ? 'cloth' : 'bare', poly([[at, top + 1.1 * k], [at + pw, top + 1.1 * k], [at + pw * (0.92 + rnd() * 0.2), top + 1.1 * k + ph], [at + pw * 0.08, top + 1.1 * k + ph * (0.9 + rnd() * 0.15)]]));
    at += pw + 0.8 * k;
  }
}

/** Damların üstünde dönen taklacı güvercinler. */
export function pigeons(row: Row, rnd: () => number, cx: number, cy: number, n: number, spread: number) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.399 + rnd();
    const r = spread * Math.sqrt((i + 0.6) / n);
    const x = cx + Math.cos(a) * r * 1.5;
    const y = cy + Math.sin(a) * r * 0.62;
    const s = 2.5 + rnd() * 1.6;
    const lift = 0.5 + rnd() * 0.9;
    const lean = (rnd() - 0.5) * 1.4;
    row.add('ink', cut([[x - s, y - s * lift + lean], [x - s * 0.4, y - s * lift * 0.72 + lean * 0.4], [x, y]], 1.5), undefined, false, 'day');
    row.add('ink', cut([[x, y], [x + s * 0.4, y - s * lift * 0.66 - lean * 0.4], [x + s, y - s * lift * 0.8 - lean]], 1.5), undefined, false, 'day');
    row.add('ink', cut([[x - s * 0.36, y - 0.2], [x, y + 0.5], [x + s * 0.5, y + 0.4]], 1.5), undefined, false, 'day');
  }
}

/** Damdan uçurulan altıgen uçurtma: iki renk dilimler, yanlarda püskül, düğümlü kuyruk ve dama inen ip. */
export function kite(row: Row, x: number, y: number, s: number, lean: number, roof: readonly [number, number]) {
  const at = (r: number, deg: number, ox = x, oy = y): [number, number] => {
    const a = (deg * Math.PI) / 180 + lean;
    return [ox + Math.cos(a) * r, oy + Math.sin(a) * r];
  };
  row.add('ink', cut([[x, y], [x + (roof[0] - x) * 0.3, y + (roof[1] - y) * 0.5], [x + (roof[0] - x) * 0.68, y + (roof[1] - y) * 0.84], roof], 0.55), undefined, false, 'day');
  const [tx, ty] = at(s, 90);
  const tail = Array.from({ length: 10 }, (_, i) => [tx + Math.sin(i * 0.95) * s * 0.5 - lean * i * s * 0.22, ty + i * s * 0.42] as [number, number]);
  row.add('ink', cut(tail, 0.8), undefined, false, 'day');
  for (const i of [2, 5, 8]) {
    const [bx, by] = tail[i];
    row.add('cloth', poly([[bx - s * 0.34, by - s * 0.2], [bx, by], [bx - s * 0.34, by + s * 0.2]]), undefined, false, 'day');
    row.add('cloth', poly([[bx + s * 0.34, by - s * 0.2], [bx, by], [bx + s * 0.34, by + s * 0.2]]), undefined, false, 'day');
  }
  for (let i = 0; i < 6; i++) {
    row.add(i % 2 ? 'cloth' : 'bare', poly([[x, y], at(s, i * 60 + 30), at(s, i * 60 + 90)]), undefined, false, 'day');
  }
  for (const side of [30, 150]) {
    const [ex, ey] = at(s, side);
    for (const d of [-0.5, 0, 0.5]) row.add('ink', cut([[ex, ey], [ex + Math.cos((side * Math.PI) / 180) * s * 0.2 + d * s * 0.2, ey + s * 0.4], [ex + d * s * 0.5, ey + s * 0.75]], 0.6), undefined, false, 'day');
  }
}

/** Eski Mardin'in dar sokaklarında hâlâ yük taşıyan eşek. Heybesi over satırına çizilir, gövdenin üstünde kalsın. */
export function donkey(row: Row, over: Row, x: number, yb: number, k: number, dir: 1 | -1 = 1) {
  const p = (pts: [number, number][]) => poly(pts.map(([a, b]) => [x + a * k * dir, yb - b * k]));
  row.add('ink', p([[-8, 11.5], [-9, 9.5], [-8.6, 6.6], [-8, 0], [-6.8, 0], [-6.2, 5.6], [2.6, 5.4], [3.2, 0], [4.4, 0], [4.9, 6.6], [6, 9.2], [8.2, 13.4], [11.4, 11.4], [12.6, 12.2], [12.4, 13.4], [9.4, 16.4], [9.6, 20], [8.5, 20.4], [7.7, 17.2], [7, 20.4], [5.9, 19.8], [6.4, 16.2], [3.6, 12.6], [-2, 11.6]]));
  row.add('ink', p([[-5.4, 6], [-4.6, 0], [-3.4, 0], [-3.6, 6]]));
  row.add('ink', p([[0.4, 6], [0.2, 0], [1.4, 0], [2, 6]]));
  row.add('ink', cut([[x - 8.4 * k * dir, yb - 11 * k], [x - 10.4 * k * dir, yb - 8.6 * k], [x - 10 * k * dir, yb - 4.4 * k]], 0.9 * k));
  over.add('cloth', p([[-4.4, 13.4], [2.2, 13.4], [2.8, 6.8], [-0.6, 6.2], [-1, 9.6], [-1.6, 6.2], [-5, 6.8]]));
}

/** Ayakta duran biri: kasket, ceket, pantolon. */
export function person(row: Row, x: number, yb: number, k: number, dir: 1 | -1 = 1) {
  const p = (pts: [number, number][]) => poly(pts.map(([a, b]) => [x + a * k * dir, yb - b * k]));
  row.add('ink', p([[-2.2, 0], [-1.7, 8.6], [1.9, 8.6], [2.6, 0], [1.2, 0], [0.2, 6], [-0.8, 0]]));
  row.add('cloth', p([[-2.4, 7.8], [-2.7, 13.6], [-1.2, 14.8], [1.3, 14.8], [2.6, 13.6], [2.4, 7.8]]));
  row.add('ink', cut([[x + 2.2 * k * dir, yb - 13.6 * k], [x + 4 * k * dir, yb - 11 * k], [x + 6.4 * k * dir, yb - 11.4 * k]], 1.2 * k));
  row.add('bare', circle(x + 0.2 * k * dir, yb - 16.7 * k, 1.75 * k));
  row.add('ink', p([[-1.9, 17], [-1.6, 18.7], [1.4, 19], [3.4, 17.5], [2, 17.3]]));
}

/** Su kenarında alçak masa, iki kürsü, çay içen iki kişi. */
export function teaTable(row: Row, x: number, yb: number, k: number) {
  for (const dir of [1, -1] as const) {
    const p = (pts: [number, number][]) => poly(pts.map(([a, b]) => [x + a * k * dir, yb - b * k]));
    row.add('ink', p([[-10.6, 0], [-10.2, 3.6], [-6.6, 3.6], [-6.2, 0], [-7, 0], [-7.4, 2.4], [-9.4, 2.4], [-9.8, 0]]));
    row.add('ink', p([[-9.8, 3.8], [-9.6, 6], [-4.6, 6], [-4.4, 0], [-5.6, 0], [-5.9, 3.8]]));
    row.add(dir > 0 ? 'cloth' : 'field', p([[-10, 5.4], [-10.2, 10.6], [-8.8, 11.6], [-7, 11.4], [-6.4, 5.4]]));
    row.add('bare', circle(x - 8 * k * dir, yb - 13.2 * k, 1.6 * k));
    row.add('ink', cut([[x - 7.4 * k * dir, yb - 10.4 * k], [x - 5.4 * k * dir, yb - 8.4 * k], [x - 3 * k * dir, yb - 8.6 * k]], 1.1 * k));
  }
  row.add('ink', poly([[x - 3.6 * k, yb - 5.4 * k], [x + 3.6 * k, yb - 5.4 * k], [x + 3.6 * k, yb - 4.4 * k], [x + 2.6 * k, yb - 4.4 * k], [x + 3 * k, yb], [x + 2 * k, yb], [x + 1.6 * k, yb - 4.4 * k], [x - 1.6 * k, yb - 4.4 * k], [x - 2 * k, yb], [x - 3 * k, yb], [x - 2.6 * k, yb - 4.4 * k], [x - 3.6 * k, yb - 4.4 * k]]));
  row.add('ink', poly([[x - 1 * k, yb - 5.6 * k], [x - 1.3 * k, yb - 7.8 * k], [x - 0.4 * k, yb - 9 * k], [x + 0.6 * k, yb - 9 * k], [x + 1.4 * k, yb - 7.8 * k], [x + 1 * k, yb - 5.6 * k]]));
}
/** Yamaçtaki ot öbeği. */
export function tuft(row: Row, rnd: () => number, x: number, y: number, s: number) {
  const n = 3 + Math.floor(rnd() * 3);
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1) - 0.5) * 2;
    row.add('ink', cut([[x + u * s * 0.5, y], [x + u * s * 0.8, y - s * 0.5], [x + u * s * 1.2 + (rnd() - 0.5) * s * 0.3, y - s * (1.1 - Math.abs(u) * 0.4)]], s * 0.3));
  }
}