import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { readPins } from '../scripts/prints/read-pins.mjs';
import { flightAt, within, zoomAround } from '../src/utils/camera.ts';
import { boxOf, fitTo, frameSpots, hit, poseOf, STANDS, TOWNS } from '../src/utils/spots.ts';
import { toWorld } from '../src/utils/world.ts';

const CITIES = ['mardin', 'nusaybin'];
const LANGUAGES = ['tr', 'en', 'ar'];
const PINS = readPins();
/** Haritadaki butun resimler, adlari verilen dilde. */
const inLanguage = (lang) => {
  const spot = (id, city, kind, at) => ({ id, city, kind, ...toWorld(at), pin: PINS[id], name: [PINS[id].names[lang].words, PINS[id].names[lang].bottom] });
  return CITIES.flatMap((city) => [
    spot(city, city, 'town', TOWNS[city]),
    ...JSON.parse(readFileSync(new URL(`../src/data/${city}/places.json`, import.meta.url), 'utf8')).map((p) =>
      spot(p.id, city, p.visit.byCar ? 'road' : 'city', STANDS[p.id] ?? { latitude: p.latitude ?? p.approxLatitude, longitude: p.longitude ?? p.approxLongitude })),
  ]);
};

/** Haritanin eni, sekmeler dusulunce kalan boyu, ustten basliga ayrilan payi ve yazi buyuklugu. */
const PHONES = [[320, 518, 70], [360, 590, 74], [375, 617, 70], [390, 760, 97], [430, 848, 109], [411, 800, 100, 1.3]];

/** Bir ekranda gorunen resimler ve ekrandaki yerleri. `closer`: sehrin butununun kac kati yakindan. */
function scene(lang, [width, height, top, text = 1], view, closer = 1) {
  const all = inLanguage(lang);
  const size = { width, height, text };
  const region = frameSpots(all.filter((s) => s.kind !== 'city'), size, { top, bottom: 70 }, { margin: 6 });
  const home = Object.fromEntries(CITIES.map((c) => [c, frameSpots(all.filter((s) => s.city === c && s.kind === 'city'), size, { top, bottom: 256 })]));
  const spots = all.map((s) => ({ ...s, z0: home[s.city].z }));
  const cam = view === 'region' ? region : { ...home[view], z: home[view].z * closer };
  const shown = spots.flatMap((s) => {
    const pose = poseOf(s, cam.z, region.z, fitTo(size));
    const [x, y] = [width / 2 + (s.x - cam.x) * cam.z, height / 2 + (s.y - cam.y) * cam.z];
    const b = boxOf(s, pose);
    const box = [b[0] + x, b[1] + y, b[2] + x, b[3] + y];
    const [half, foot] = [(s.name[0] / 2) * pose.scale, y + pose.dy];
    return pose.opacity > 0.5 && box[2] > 0 && box[0] < width && box[3] > 0 && box[1] < height
      ? [{ s, box, name: [x + pose.dx - half, foot + 3 * pose.scale, x + pose.dx + half, box[3] - 3 * pose.scale] }]
      : [];
  });
  return { size, cam, region, spots, shown };
}

const everywhere = (check) => {
  for (const lang of LANGUAGES) for (const phone of PHONES) for (const view of [...CITIES, 'region']) check(lang, phone, view, `${lang} ${phone} ${view}`);
};

test('yakinlasirken parmagin altindaki yer kaymaz', () => {
  const size = { width: 390, height: 794 };
  const at = ({ x, y, z }, fx, fy) => [x + (fx - 195) / z, y + (fy - 397) / z];
  const before = { x: 1200, y: -300, z: 0.2 };
  const after = zoomAround(before, size, 80, 640, 0.9);
  at(before, 80, 640).forEach((v, i) => assert.ok(Math.abs(v - at(after, 80, 640)[i]) < 1e-6));
});

test('oteki sehre ucarken once yukselir, tam hedefte iner', () => {
  const [a, b] = [{ x: -21000, y: -12500, z: 0.3 }, { x: 20800, y: 14500, z: 0.3 }];
  assert.deepEqual(flightAt(a, b, 390, 0), a);
  assert.deepEqual(flightAt(a, b, 390, 1), b);
  const middle = flightAt(a, b, 390, 0.5);
  assert.ok(middle.z < 0.03, `ortada yakinlik ${middle.z}`);
  const last = flightAt(a, b, 390, 0.999);
  assert.ok(Math.hypot(last.x - b.x, last.y - b.y) < 120 && Math.abs(last.z - b.z) < 0.01, 'inis sicramali');
  assert.deepEqual(within({ x: 5, y: -9 }, { x: 0, y: 0, w: 4, h: 4 }), { x: 4, y: 0 });
});

test('her telefonda ve her dilde butun yerler adlariyla ekrana sigar', () => {
  everywhere((lang, phone, view, where) => {
    const { size, spots, shown } = scene(lang, phone, view);
    for (const { id } of spots.filter((s) => (view === 'region' ? s.kind !== 'city' : s.city === view && s.kind === 'city'))) {
      const box = shown.find((q) => q.s.id === id)?.box;
      assert.ok(box, `${where}: ${id} gorunmuyor`);
      assert.ok(box[0] >= 0 && box[2] <= size.width && box[1] >= phone[2] - 5 && box[3] <= size.height - 64, `${where}: ${id} tasiyor ${box.map(Math.round)}`);
    }
  });
});

test('her resme dokununca kendisi secilir', () => {
  everywhere((lang, phone, view, where) => {
    const { size, cam, region, spots, shown } = scene(lang, phone, view);
    for (const { s, box } of shown.filter((q) => q.box[0] >= 0 && q.box[2] <= size.width)) {
      assert.equal(hit(spots, cam, size, region.z, (box[0] + box[2]) / 2, (box[1] + box[3]) / 2), s.id, where);
    }
  });
});

test('adlar hicbir yakinlikta birbirinin ustune binmez', () => {
  const clash = [];
  everywhere((lang, phone, view, where) => {
    // 2016'nin en kucuk telefonunda on bir yer yan yana sigmaz; orada adlar yaklasinca acilir.
    if (phone[0] < 360) return;
    for (const closer of view === 'region' ? [1] : [1, 1.4, 1.9, 2.7, 3.8]) {
      const { shown } = scene(lang, phone, view, closer);
      shown.forEach((p, i) => shown.slice(i + 1).forEach((q) => {
        const [w, h] = [Math.min(p.name[2], q.name[2]) - Math.max(p.name[0], q.name[0]), Math.min(p.name[3], q.name[3]) - Math.max(p.name[1], q.name[1])];
        if (w > 5 && h > 4) clash.push(`${where} x${closer}: ${p.s.id} + ${q.s.id} ${Math.round(w)}x${Math.round(h)}`);
      }));
    }
  });
  assert.deepEqual(clash, []);
});
