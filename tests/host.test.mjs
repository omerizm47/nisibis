import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { openingOf, reasonFor, suggestPlace } from '../src/utils/host.ts';

const mardin = JSON.parse(readFileSync(new URL('../src/data/mardin/places.json', import.meta.url), 'utf8'));
const place = (id) => mardin.find((p) => p.id === id);
const now = (o) => ({ phase: 'midday', weekday: 3, minutes: 12 * 60, toSunset: 240, summer: false, ...o });
const nowhere = () => null;

test('muze pazartesi kapali, gise kapaninca da kapali sayilir', () => {
  const muze = place('mardin-muzesi');
  assert.deepEqual(openingOf(muze, { weekday: 1, minutes: 600 }), { kind: 'closedToday' });
  assert.deepEqual(openingOf(muze, { weekday: 2, minutes: 500 }), { kind: 'opensAt', time: '08:30' });
  assert.deepEqual(openingOf(muze, { weekday: 2, minutes: 600 }), { kind: 'openUntil', time: '17:10' });
  assert.deepEqual(openingOf(muze, { weekday: 2, minutes: 17 * 60 + 10 }), { kind: 'closedNow' });
});

test('saati bilinmeyen yer icin acik ya da kapali denmez', () => {
  assert.equal(openingOf(place('kirklar-kilisesi'), { weekday: 0, minutes: 600 }), null);
});

test('gun batimina yakin terasi onerir, sebebini dakikasiyla soyler', () => {
  const golden = now({ phase: 'golden', minutes: 16 * 60, toSunset: 48 });
  const pick = suggestPlace(mardin, [], golden, nowhere);
  assert.equal(pick.id, 'zinciriye-medresesi');
  assert.deepEqual(reasonFor(pick, golden, null), { key: 'golden', minutes: 48 });
});

test('pazar sabahi carsiyi, pazartesi muzeyi one cikarmaz', () => {
  const rest = mardin.filter((p) => ['revakli-carsi', 'mardin-muzesi', 'latifiye-camii'].includes(p.id));
  const morning = (weekday) => now({ phase: 'morning', minutes: 9 * 60, weekday });
  assert.notEqual(suggestPlace(rest, ['mardin-muzesi'], morning(0), nowhere).id, 'revakli-carsi');
  assert.notEqual(suggestPlace(rest, ['revakli-carsi'], morning(1), nowhere).id, 'mardin-muzesi');
});

test('ogle serinligi yalnizca yazin sebep sayilir', () => {
  const abbara = place('abbaralar');
  assert.deepEqual(reasonFor(abbara, now({ summer: true }), null), { key: 'midday' });
  assert.equal(reasonFor(abbara, now({ summer: false }), null), null);
});

test('yalnizca hikayesi okunan yer, gezilecek yer varken onerilmez', () => {
  const nusaybin = JSON.parse(readFileSync(new URL('../src/data/nusaybin/places.json', import.meta.url), 'utf8'));
  const border = nusaybin.find((p) => p.visit.storyOnly);
  const others = nusaybin.filter((p) => p !== border).map((p) => p.id);
  const near = (p) => (p === border ? 50 : 9000);
  assert.equal(openingOf(border, now()).kind, 'story');
  assert.notEqual(suggestPlace(nusaybin, others.slice(1), now(), near), border);
  assert.equal(suggestPlace(nusaybin, others, now(), near), border);
});

test('girilemeyen kale yakinda olsa bile ilk oneri olmaz; hepsi gezildiyse oneri yok', () => {
  const near = (p) => (p.id === 'mardin-kalesi' ? 100 : 900);
  assert.notEqual(suggestPlace(mardin, [], now(), near).id, 'mardin-kalesi');
  assert.equal(suggestPlace(mardin, mardin.map((p) => p.id), now(), nowhere), null);
});
