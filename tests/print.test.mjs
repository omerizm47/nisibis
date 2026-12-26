import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CLOTH, MAP_DAY, MAP_NIGHT } from '../scripts/prints/inks.mjs';
import { palettes } from '../src/theme/palette.ts';

/** WCAG karsitlik orani. */
function contrast(a, b) {
  const [x, y] = [a, b].map((hex) => {
    const [r, g, bl] = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl + 0.05;
  });
  return Math.max(x, y) / Math.min(x, y);
}

const readable = (ink, ground, what) => {
  const ratio = contrast(ink, ground);
  assert.ok(ratio >= 4.5, `${what}: ${ratio.toFixed(2)}`);
};

// Kucuk yazi icin WCAG AA siniri 4.5'tir. Gunes altinda, sokakta okunacak bir rehber bu.
test('sayfadaki her yazi iki yuzde de okunur', () => {
  for (const [mode, c] of Object.entries(palettes)) {
    for (const ground of ['ground', 'raised']) {
      for (const ink of ['ink', 'ink2', 'ink3', 'accent', 'alert']) readable(c[ink], c[ground], `${mode} ${ink}/${ground}`);
    }
    readable(c.ground, c.ink, `${mode} dugme`);
    readable(c.onOchre, c.ochre, `${mode} yapilan is`);
  }
});

test('haritadaki adlar ve kahverengi levha gunduz de gece de okunur', () => {
  readable('#2B1A10', MAP_DAY.halo, 'gunduz yer adi');
  readable('#F6E7C9', MAP_NIGHT.halo, 'gece yer adi');
  readable(MAP_DAY.word, MAP_DAY.halo, 'gunduz sokak adi');
  readable(MAP_NIGHT.word, MAP_NIGHT.halo, 'gece sokak adi');
  readable('#FFF9EC', '#6A3A1F', 'levha');
});

test('sayfanin zemini bezin ta kendisidir; resim sayfaya eksiz oturur', () => {
  assert.equal(palettes.day.ground, CLOTH);
  assert.equal(MAP_DAY.base, CLOTH);
});
