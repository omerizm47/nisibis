// Sehir resminin ve haritadaki yapilarin kalip duzeni: hangi malzeme hangi boyayi alir, cizgisi ne kalinlikta.

/** Kale her zaman boyalidir: icine girilmez ama her yerden gorunur. */
const ALWAYS = new Set(['mardin-kalesi']);

const DARK = new Set(['void', 'window', 'domeRib', 'rockShade', 'trunk', 'shade', 'ink']);
const STONE = ['s0', 's1', 's2', 's3', 'sideL', 'sideR', 'shade', 'edge', 'boulder'];

/** Hangi malzeme hangi boyanin kalibina girer; sonraki sayilar kalibin kagittaki kaymasi. */
const PLATES = [
  ['ridgeFar', (s) => s.m === 'ridgeFar', 0.4, 0.9],
  ['ridgeNear', (s) => s.m === 'ridgeNear', 0.5, 0.8],
  ['slope', (s) => s.m === 'slope', 0.7, 0.8],
  ['wall', (s) => !s.landmark && s.m !== 's2' && STONE.includes(s.m), 0.3, 0.4],
  ['wall2', (s) => !s.landmark && s.m === 's2', 1.1, -0.7],
  ['mark', (s) => s.landmark && STONE.includes(s.m), 1.0, -0.8],
  ['dome', (s) => s.m === 'dome' || s.m === 'domeRib', -0.9, 0.7],
  ['rock', (s) => s.m === 'rock' || s.m === 'rockShade', -0.8, 0.9],
  ['crag', (s) => s.m === 'rockLight', 0.3, 0.2],
  ['tree', (s) => s.m === 'tree' || s.m === 'trunk', 0.8, 0.8],
  ['light', (s) => s.m === 'treeLight' || s.m === 'waterLight', 0.2, 0.2],
  ['plain', (s) => s.m === 'plain', 0.4, 0.4],
  ['plainDark', (s) => s.m === 'plainDark', 0.4, 0.4],
  ['field', (s) => s.m === 'field', 0.7, 0.6],
  ['water', (s) => s.m === 'water', 0.5, -0.5],
  ['cloth', (s) => s.m === 'cloth', -0.7, 0.6],
  ['bare', (s) => s.m === 'bare', 0.2, 0.1],
];
const unpainted = (s) => s.landmark && !ALWAYS.has(s.stop);

/** Uzaktaki evin cizgisi incedir. */
const weight = (s) => (1.16 - Math.min(0.34, s.haze) * 2) * (s.landmark ? 1.2 : 1);

function keyLine(s) {
  if (DARK.has(s.m)) return ['#fff'];
  if (s.m === 'edge') return s.haze < 0.12 ? ['#000', '#fff', 0.5] : ['#000'];
  if (s.m === 'boulder' || s.m === 'bare') return ['#000', '#fff', 0.62];
  if (['rockLight', 'treeLight', 'waterLight', 'plainDark', 'field'].includes(s.m)) return ['#000'];
  if (s.m === 'sideL' || s.m === 'sideR') return ['#000', '#fff', weight(s) * 0.6];
  if (s.m === 'ridgeFar') return ['#000', '#fff', 0.55];
  if (s.m === 'ridgeNear') return ['#000', '#fff', 0.75];
  return ['#000', '#fff', weight(s)];
}

export const CITY = { plates: PLATES, keyLine, unpainted };
