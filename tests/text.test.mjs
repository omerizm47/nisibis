import assert from 'node:assert/strict';
import { test } from 'node:test';
import { phrase } from '../src/utils/text.ts';

test('kartta cumlenin icinde kalan sehir adi buyuk harfle yazilir, oteki parcalar kucukle', () => {
  assert.equal(phrase(['Berrak sulu bir vadi', 'Nusaybin’den arabayla 23 km', 'Gezmesi 120 dk'], 'tr'), 'Berrak sulu bir vadi, Nusaybin’den arabayla 23 km, gezmesi 120 dk');
  assert.equal(phrase(['2. durak', 'İçine girilmez'], 'tr'), '2. durak, içine girilmez');
});
