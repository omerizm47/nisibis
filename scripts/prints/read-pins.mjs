// src/art/pins.ts icindeki olculeri Node'dan okur; gorsel yollari yazi olarak gelir.

import { readFileSync } from 'node:fs';

export function readPins() {
  const src = readFileSync(new URL('../../src/art/pins.ts', import.meta.url), 'utf8');
  const body = src.match(/PINS: Record<string, Pin> = (\{[\s\S]*\});/)[1];
  return new Function(`return ${body.replace(/require\(([^)]*)\)/g, '$1')}`)();
}
