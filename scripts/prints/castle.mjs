import { toWorld } from '../../src/utils/world.ts';
import { height } from './terrain.mjs';

/** Kalenin oturdugu kaya askeri bolgedir: ustundeki yapilar ve yollar cizilmez, yalnizca kaya durur. */
const CASTLE = { latitude: 37.3162, longitude: 40.7402, rx: 640, ry: 190, above: 1112 };
const centre = toWorld(CASTLE);

/** Duzlemdeki nokta, metre, kalenin kayasinin ustunde mi? */
export const onCastle = ({ x, y }) => ((x - centre.x) / CASTLE.rx) ** 2 + ((y - centre.y) / CASTLE.ry) ** 2 < 1 && height(x, y) > CASTLE.above;
