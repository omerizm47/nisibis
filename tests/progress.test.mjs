import assert from 'node:assert/strict';
import { test } from 'node:test';
import { restoreProgress, toggleSeen, toggleTask } from '../src/utils/progress.ts';

const tasks = [
  { id: 'minber', relatedPoiId: 'ulu-cami' },
  { id: 'bakirci', relatedPoiId: 'carsi' },
  { id: 'telkari', relatedPoiId: 'carsi' },
  { id: 'mirra', relatedPoiId: null },
];

test('eski surumde yalnizca gorev isaretleyenin duraklari gezilmis gelir', () => {
  const p = restoreProgress({ places: ['kale'], tasks: ['minber', 'mirra', 'minber', 'silinmis-gorev'] }, tasks);
  assert.deepEqual(p.places, ['kale', 'ulu-cami']);
  assert.deepEqual(p.tasks, ['minber', 'mirra', 'silinmis-gorev']);
});

test('gorev yapmak duragi gezilmis sayar, gorevi geri almak durak isaretini silmez', () => {
  const done = toggleTask({ places: [], tasks: [] }, 'bakirci', tasks);
  assert.deepEqual(done, { places: ['carsi'], tasks: ['bakirci'] });
  assert.deepEqual(toggleTask(done, 'bakirci', tasks), { places: ['carsi'], tasks: [] });
  assert.deepEqual(toggleTask({ places: [], tasks: [] }, 'mirra', tasks), { places: [], tasks: ['mirra'] });
});

test('gezmedim demek o duragin gorevlerini geri alir, otekilere dokunmaz', () => {
  const all = { places: ['carsi', 'ulu-cami'], tasks: ['bakirci', 'telkari', 'minber'] };
  assert.deepEqual(toggleSeen(all, 'carsi', tasks), { places: ['ulu-cami'], tasks: ['minber'] });
});
