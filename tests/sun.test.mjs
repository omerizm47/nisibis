import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cityLight, cityWeekday, formatCityTime, sunPosition, sunTimes } from '../src/utils/sun.ts';

const MARDIN = { latitude: 37.3133, longitude: 40.739 };
const NUSAYBIN = { latitude: 37.0725, longitude: 41.2152 };
const at = (iso) => Date.parse(iso);

// Karsilastirma degerleri: api.sunrise-sunset.org
const REFERENCE = [
  [MARDIN, '2026-12-22', '2026-12-22T04:27:46Z', '2026-12-22T14:03:19Z'],
  [MARDIN, '2026-06-21', '2026-06-21T01:56:44Z', '2026-06-21T16:40:56Z'],
  [NUSAYBIN, '2026-03-20', '2026-03-20T03:18:37Z', '2026-03-20T15:26:37Z'],
];

test('dogus ve batis bagimsiz kaynakla otuz saniye icinde ortusur', () => {
  for (const [place, day, sunrise, sunset] of REFERENCE) {
    const t = sunTimes(at(`${day}T09:00:00Z`), place);
    assert.ok(Math.abs(t.sunrise - at(sunrise)) < 30_000, `${day} dogus ${new Date(t.sunrise).toISOString()}`);
    assert.ok(Math.abs(t.sunset - at(sunset)) < 30_000, `${day} batis ${new Date(t.sunset).toISOString()}`);
  }
});

test('gun, telefonun degil sehrin takvimine gore degisir', () => {
  // 21.30 UTC, Mardin saatiyle ertesi gunun 00.30'u.
  const lateUtc = sunTimes(at('2026-12-21T21:30:00Z'), MARDIN);
  assert.ok(Math.abs(lateUtc.sunrise - at('2026-12-22T04:27:46Z')) < 30_000);
  assert.equal(cityWeekday(at('2026-12-20T21:30:00Z')), 1);
  assert.equal(cityWeekday(at('2026-12-20T20:30:00Z')), 0);
});

test('gunes sabah dogudan, aksam batidan vurur', () => {
  assert.ok(sunPosition(at('2026-06-21T03:00:00Z'), MARDIN).azimuth < 120);
  assert.ok(sunPosition(at('2026-06-21T15:30:00Z'), MARDIN).azimuth > 240);
});

test('isik evreleri ve siradaki gun olayi', () => {
  const light = (iso) => cityLight(at(iso), MARDIN);
  assert.equal(light('2026-12-22T02:00:00Z').phase, 'night');
  assert.equal(light('2026-12-22T04:10:00Z').phase, 'dawn');
  assert.equal(light('2026-12-22T05:30:00Z').phase, 'morning');
  assert.equal(light('2026-12-22T09:30:00Z').phase, 'midday');
  assert.equal(light('2026-12-22T13:15:00Z').phase, 'golden');
  assert.equal(light('2026-12-22T14:15:00Z').phase, 'dusk');

  const golden = light('2026-12-22T13:15:00Z').next;
  assert.equal(golden.kind, 'sunset');
  assert.ok(Math.abs(golden.minutes - 48) <= 2);

  // Gece yarisindan once siradaki olay ertesi gunun dogusudur.
  const evening = light('2026-12-22T19:00:00Z').next;
  assert.equal(evening.kind, 'sunrise');
  assert.ok(evening.at > at('2026-12-23T04:00:00Z') && evening.at < at('2026-12-23T05:00:00Z'));
});

test('sehir saati Turkcede noktayla yazilir', () => {
  assert.equal(formatCityTime(at('2026-12-22T14:03:00Z'), 'tr'), '17.03');
  assert.equal(formatCityTime(at('2026-12-22T14:03:00Z'), 'en'), '17:03');
});
