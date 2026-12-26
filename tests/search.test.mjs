import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { matchPlaces } from '../src/utils/search.ts';

const read = (city) => JSON.parse(readFileSync(new URL(`../src/data/${city}/places.json`, import.meta.url), 'utf8'));
const mardin = read('mardin');
const nusaybin = read('nusaybin');
const ids = (places, search) => matchPlaces(places, search).map((p) => p.id);

test('telefonda sapkasiz ve duz kesmeyle yazilan soz de bulur', () => {
  assert.deepEqual(ids(mardin, { query: ' sehidiye ' }), ids(mardin, { query: 'Şehidiye' }));
  assert.ok(ids(mardin, { query: 'sehidiye' }).includes('sehidiye-medresesi'));
  assert.deepEqual(ids(mardin, { query: "1895'te" }), ids(mardin, { query: '1895’te' }));
  assert.deepEqual(ids(mardin, { query: "1895'te" }), ['mardin-muzesi']);
});

test('yabanci, yeri kendi dilindeki adiyla da bulur', () => {
  const english = JSON.parse(readFileSync(new URL('../src/i18n/content.en.json', import.meta.url), 'utf8')).places;
  const wordsOf = (p) => `${english[p.id].name} ${english[p.id].what} ${english[p.id].short}`;
  assert.deepEqual(ids(mardin, { query: 'cistern', wordsOf }), ['dara-antik-kenti']);
  assert.deepEqual(ids(mardin, { query: 'cistern' }), []);
  assert.ok(ids(mardin, { query: 'ulu cami', wordsOf }).includes('mardin-ulu-camii'));
});

test('bir sehirde olmayan sey oteki sehirde bulunur', () => {
  assert.deepEqual(ids(mardin, { query: 'piknik' }), []);
  assert.deepEqual(ids(nusaybin, { query: 'piknik' }), ['beyazsu']);
});
