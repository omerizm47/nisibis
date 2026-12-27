// Sehrin butunu gorunurken haritadaki resimlere yer bulur. Resimler sehrin ustunde ve altinda iki
// sirada durur, her birinden gercek noktasina olabildigince dik bir cizgi iner. Uc dildeki adlarin en
// genisine gore, buyuk ve kucuk telefonda, sokak boyuna kadar bes yakinlikta birden denenir.
//
//   node --no-warnings scripts/arrange-pins.mjs [sehir]   prints/arrangement.json icindekini inceltir; yeni
//                                                         yere once elle kaba bir yer yazilir
//   node --no-warnings scripts/generate-pins.mjs          sonra bu islenir

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { boxOf, fitTo, frameSpots, poseOf, STANDS, THREAD, threadEnd } from '../src/utils/spots.ts';
import { toWorld } from '../src/utils/world.ts';
import { random } from './prints/press.mjs';
import { readPins } from './prints/read-pins.mjs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const file = new URL('./prints/arrangement.json', import.meta.url);
const placed = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
const PINS = readPins();
const SCREENS = [
  { size: { width: 390, height: 760 }, inset: { top: 97, bottom: 256 }, weight: 0.65 },
  { size: { width: 360, height: 590 }, inset: { top: 74, bottom: 256 }, weight: 0.45 },
];
/** Sehrin butununun kac kati yakindan bakiliyor ve o bakis ne kadar onemli. */
const ZOOMS = [[1.4, 0.4], [1.9, 0.45], [2.7, 0.5], [3.8, 0.45]];

const overlap = (a, b, pad) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0]) + pad) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]) + pad);
const within = ([l, t, r, b], x, y, pad) => x > l - pad && x < r + pad && y > t - pad && y < b + pad;

for (const city of process.argv[2] ? [process.argv[2]] : ['mardin', 'nusaybin']) {
  const spots = JSON.parse(read(`../src/data/${city}/places.json`)).filter((p) => !p.visit.byCar && PINS[p.id]).map((p) => {
    const at = STANDS[p.id] ?? { latitude: p.latitude ?? p.approxLatitude, longitude: p.longitude ?? p.approxLongitude };
    const names = Object.values(PINS[p.id].names);
    return {
      id: p.id, kind: 'city', ...toWorld(at),
      pin: { ...PINS[p.id], shift: [...(placed[p.id]?.shift ?? [0, 0])], near: [...(placed[p.id]?.near ?? [0, 0])] },
      name: [Math.max(...names.map((n) => n.words)), Math.max(...names.map((n) => n.bottom))],
    };
  });
  const lay = (z0, z, fit) => spots.map((s) => {
    const pose = poseOf({ ...s, z0 }, z, z0, fit);
    const b = boxOf(s, pose);
    const [x, y] = [s.x * z, s.y * z];
    return { b: [b[0] + x, b[1] + y, b[2] + x, b[3] + y], x, y, dx: pose.dx, dy: pose.dy, far: Math.hypot(pose.dx, pose.dy) > THREAD, end: threadEnd(s, pose) };
  });
  const cost = (parts) => {
    let e = 0;
    // Yakindan bakinca resim yerinde durmali.
    for (const { pin } of spots) { const d = Math.hypot(...pin.near); e += d ** 1.35 * 0.26 + Math.max(0, d - 58) * 6; }
    for (const { size, inset, weight } of SCREENS) {
      const fit = fitTo(size);
      const { z: z0 } = frameSpots(spots, size, inset);
      let sum = 150 / z0;
      const home = lay(z0, z0, fit);
      const tall = Math.max(...home.map((q) => q.b[3])) - Math.min(...home.map((q) => q.b[1]));
      sum += Math.max(0, tall - (size.height - inset.top - inset.bottom - 10)) * 12;
      home.forEach((p, i) => {
        // Cizgi dik insin: yana kayma pahali, yukari asagi ucuz.
        sum += Math.abs(p.dx) ** 1.25 * 0.9 + Math.abs(p.dy) * 0.32 + Math.max(0, Math.hypot(p.dx, p.dy) - 78 * fit) ** 1.5;
        home.forEach((q, j) => {
          if (j > i) sum += overlap(p.b, q.b, 11 * fit) * 1.3;
          // Hicbir resim bir noktayi ortmesin; cizgi baska resmin arkasindan gecmesin.
          if ((i !== j || p.far) && within(p.b, q.x, q.y, 5)) sum += i === j ? 90 : 130;
          if (i !== j && q.far) for (let t = 0.1; t < 1; t += 0.1) if (within(p.b, q.x + q.end[0] * t, q.y + q.end[1] * t, 3)) sum += 9;
        });
      });
      if (parts) parts.push([`${size.width}`, sum]);
      e += sum * weight;
      for (const [k, share] of ZOOMS) {
        const list = lay(z0, Math.min(1.2, z0 * k), fit);
        let bad = 0;
        list.forEach((p, i) => list.forEach((q, j) => {
          if (j > i) bad += overlap(p.b, q.b, 4) * 1.1;
          if (i !== j && within(p.b, q.x, q.y, 0)) bad += 7;
        }));
        if (parts) parts.push([`x${k}`, bad]);
        e += bad * share * weight;
      }
    }
    return e;
  };
  const rnd = random(city.length * 7);
  const copy = () => spots.map(({ pin }) => [[...pin.shift], [...pin.near]]);
  let now = cost();
  let best = now;
  let keep = copy();
  const steps = 70000;
  for (let round = 0; round < 6; round++) {
    for (let i = 0; i < steps; i++) {
      const heat = 5 * (1 - i / steps) ** 3 + 0.04;
      const { pin } = spots[Math.floor(rnd() * spots.length)];
      const key = rnd() < 0.62 ? 'shift' : 'near';
      const was = pin[key];
      const reach = 2 + 9 * (1 - i / steps);
      pin[key] = key === 'near' && rnd() < 0.12 ? [0, 0] : [was[0] + (rnd() - 0.5) * reach, was[1] + (rnd() - 0.5) * reach];
      const next = cost();
      if (next < now || rnd() < Math.exp((now - next) / heat)) {
        now = next;
        if (now < best) { best = now; keep = copy(); }
      } else pin[key] = was;
    }
    spots.forEach(({ pin }, i) => { [pin.shift, pin.near] = keep[i].map((v) => [...v]); });
    now = best;
  }
  spots.forEach(({ id, pin }, i) => {
    [pin.shift, pin.near] = keep[i].map((v) => (Math.hypot(...v) < 3 ? [0, 0] : v.map(Math.round)));
    placed[id] = { shift: pin.shift, near: pin.near };
  });
  const parts = [];
  cost(parts);
  console.log(city, 'enerji', best.toFixed(1), 'metre/nokta', (1 / frameSpots(spots, SCREENS[0].size, SCREENS[0].inset).z).toFixed(2), parts.map(([k, v]) => `${k} ${v.toFixed(0)}`).join('  '));
  for (const { id, pin } of spots) console.log(`  ${id.padEnd(28)} ${pin.shift.join(', ').padEnd(9)} ${pin.near.join(', ')}`);
}
writeFileSync(file, `{\n${Object.entries(placed).map(([id, { shift, near }]) => `  "${id}": { "shift": [${shift.join(', ')}], "near": [${near.join(', ')}] }`).join(',\n')}\n}\n`);
