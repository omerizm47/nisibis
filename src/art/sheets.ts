// scripts/generate-map.mjs uretir; elle duzenlenmez. Veri: © OpenStreetMap contributors (ODbL).
import type { ImageRequireSource } from 'react-native';
import type { CityId } from '@/types';

export interface MapSheet {
  id: string;
  /** Yöre, şehrin çevresi ya da sokak sokak ayrıntı. */
  kind: 'region' | 'wide' | 'detail';
  city: CityId | null;
  /** Düzlemdeki yeri, metre (src/utils/world.ts). */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Görselin piksel boyu. */
  px: [number, number];
  day: ImageRequireSource;
  night: ImageRequireSource;
  /** Sokak adları; yaklaşınca belirir. */
  names?: { day: ImageRequireSource; night: ImageRequireSource };
}

/** Alttan üste. */
export const MAP_SHEETS: MapSheet[] = [
  { id: 'region', kind: 'region', city: null, x: -49654.8, y: -85034.1, w: 117043.5, h: 167011.6, px: [1377, 1965], day: require('../../assets/images/maps/region-day.webp'), night: require('../../assets/images/maps/region-night.webp') },
  { id: 'mardin-wide', kind: 'wide', city: 'mardin', x: -27664.8, y: -18387.8, w: 13655.1, h: 16383.9, px: [1707, 2048], day: require('../../assets/images/maps/mardin-wide-day.webp'), night: require('../../assets/images/maps/mardin-wide-night.webp') },
  { id: 'dara-wide', kind: 'wide', city: 'mardin', x: -9310.3, y: -5010.9, w: 12591, h: 14467.7, px: [1574, 1808], day: require('../../assets/images/maps/dara-wide-day.webp'), night: require('../../assets/images/maps/dara-wide-night.webp') },
  { id: 'kiziltepe-wide', kind: 'wide', city: 'mardin', x: -41674.6, y: -6681.8, w: 12591, h: 14470.6, px: [1574, 1809], day: require('../../assets/images/maps/kiziltepe-wide-day.webp'), night: require('../../assets/images/maps/kiziltepe-wide-night.webp') },
  { id: 'beyazsu-wide', kind: 'wide', city: 'nusaybin', x: 25004.7, y: -10136.2, w: 12591, h: 14476.5, px: [1574, 1810], day: require('../../assets/images/maps/beyazsu-wide-day.webp'), night: require('../../assets/images/maps/beyazsu-wide-night.webp') },
  { id: 'morevgin-wide', kind: 'wide', city: 'nusaybin', x: 31654.9, y: -3674.3, w: 12591, h: 14465.4, px: [1574, 1808], day: require('../../assets/images/maps/morevgin-wide-day.webp'), night: require('../../assets/images/maps/morevgin-wide-night.webp') },
  { id: 'kalecik-wide', kind: 'wide', city: 'nusaybin', x: 16935.8, y: -1781.3, w: 12591, h: 14462.2, px: [1574, 1808], day: require('../../assets/images/maps/kalecik-wide-day.webp'), night: require('../../assets/images/maps/kalecik-wide-night.webp') },
  { id: 'nusaybin-wide', kind: 'wide', city: 'nusaybin', x: 14630.4, y: 7010.2, w: 12591, h: 12781.4, px: [1908, 1937], day: require('../../assets/images/maps/nusaybin-wide-day.webp'), night: require('../../assets/images/maps/nusaybin-wide-night.webp') },
  { id: 'mardin-1', kind: 'detail', city: 'mardin', x: -23630.4, y: -13904.2, w: 1773.4, h: 2631.1, px: [1364, 2024], day: require('../../assets/images/maps/mardin-1-day.webp'), night: require('../../assets/images/maps/mardin-1-night.webp'), names: { day: require('../../assets/images/maps/mardin-1-names-day.webp'), night: require('../../assets/images/maps/mardin-1-names-night.webp') } },
  { id: 'mardin-2', kind: 'detail', city: 'mardin', x: -21857, y: -13904.2, w: 1773.4, h: 2631.1, px: [1364, 2024], day: require('../../assets/images/maps/mardin-2-day.webp'), night: require('../../assets/images/maps/mardin-2-night.webp'), names: { day: require('../../assets/images/maps/mardin-2-names-day.webp'), night: require('../../assets/images/maps/mardin-2-names-night.webp') } },
  { id: 'mardin-old-1', kind: 'detail', city: 'mardin', x: -22185.1, y: -13168.3, w: 851.2, h: 1070.3, px: [1373, 1726], day: require('../../assets/images/maps/mardin-old-1-day.webp'), night: require('../../assets/images/maps/mardin-old-1-night.webp'), names: { day: require('../../assets/images/maps/mardin-old-1-names-day.webp'), night: require('../../assets/images/maps/mardin-old-1-names-night.webp') } },
  { id: 'mardin-old-2', kind: 'detail', city: 'mardin', x: -21333.8, y: -13168.3, w: 851.2, h: 1070.3, px: [1373, 1726], day: require('../../assets/images/maps/mardin-old-2-day.webp'), night: require('../../assets/images/maps/mardin-old-2-night.webp'), names: { day: require('../../assets/images/maps/mardin-old-2-names-day.webp'), night: require('../../assets/images/maps/mardin-old-2-names-night.webp') } },
  { id: 'nusaybin-1', kind: 'detail', city: 'nusaybin', x: 19462.9, y: 12403, w: 2881.8, h: 1833.7, px: [1987, 1265], day: require('../../assets/images/maps/nusaybin-1-day.webp'), night: require('../../assets/images/maps/nusaybin-1-night.webp'), names: { day: require('../../assets/images/maps/nusaybin-1-names-day.webp'), night: require('../../assets/images/maps/nusaybin-1-names-night.webp') } },
  { id: 'nusaybin-2', kind: 'detail', city: 'nusaybin', x: 19462.9, y: 14236.6, w: 2881.8, h: 1833.7, px: [1987, 1265], day: require('../../assets/images/maps/nusaybin-2-day.webp'), night: require('../../assets/images/maps/nusaybin-2-night.webp'), names: { day: require('../../assets/images/maps/nusaybin-2-names-day.webp'), night: require('../../assets/images/maps/nusaybin-2-names-night.webp') } },
  { id: 'nusaybin-old', kind: 'detail', city: 'nusaybin', x: 20358.5, y: 14159, w: 957.6, h: 933.5, px: [1545, 1506], day: require('../../assets/images/maps/nusaybin-old-day.webp'), night: require('../../assets/images/maps/nusaybin-old-night.webp'), names: { day: require('../../assets/images/maps/nusaybin-old-names-day.webp'), night: require('../../assets/images/maps/nusaybin-old-names-night.webp') } },
  { id: 'deyrulzafaran', kind: 'detail', city: 'mardin', x: -17512.2, y: -11975.4, w: 1862.1, h: 1783.5, px: [1490, 1427], day: require('../../assets/images/maps/deyrulzafaran-day.webp'), night: require('../../assets/images/maps/deyrulzafaran-night.webp'), names: { day: require('../../assets/images/maps/deyrulzafaran-names-day.webp'), night: require('../../assets/images/maps/deyrulzafaran-names-night.webp') } },
  { id: 'dara', kind: 'detail', city: 'mardin', x: -3945.8, y: 1447, w: 1862.1, h: 1780.6, px: [1490, 1424], day: require('../../assets/images/maps/dara-day.webp'), night: require('../../assets/images/maps/dara-night.webp'), names: { day: require('../../assets/images/maps/dara-names-day.webp'), night: require('../../assets/images/maps/dara-names-night.webp') } },
  { id: 'kiziltepe', kind: 'detail', city: 'mardin', x: -36310.1, y: -167, w: 1862.1, h: 1781, px: [1490, 1425], day: require('../../assets/images/maps/kiziltepe-day.webp'), night: require('../../assets/images/maps/kiziltepe-night.webp'), names: { day: require('../../assets/images/maps/kiziltepe-names-day.webp'), night: require('../../assets/images/maps/kiziltepe-names-night.webp') } },
  { id: 'beyazsu', kind: 'detail', city: 'nusaybin', x: 30387, y: -3763.4, w: 1862.1, h: 1781.7, px: [1490, 1425], day: require('../../assets/images/maps/beyazsu-day.webp'), night: require('../../assets/images/maps/beyazsu-night.webp'), names: { day: require('../../assets/images/maps/beyazsu-names-day.webp'), night: require('../../assets/images/maps/beyazsu-names-night.webp') } },
  { id: 'girnavaz', kind: 'detail', city: 'nusaybin', x: 21289.5, y: 9657, w: 1862.1, h: 1778.9, px: [1490, 1423], day: require('../../assets/images/maps/girnavaz-day.webp'), night: require('../../assets/images/maps/girnavaz-night.webp'), names: { day: require('../../assets/images/maps/girnavaz-names-day.webp'), night: require('../../assets/images/maps/girnavaz-names-night.webp') } },
  { id: 'kalecik', kind: 'detail', city: 'nusaybin', x: 22326.9, y: 4651.9, w: 1862.1, h: 1779.9, px: [1490, 1424], day: require('../../assets/images/maps/kalecik-day.webp'), night: require('../../assets/images/maps/kalecik-night.webp'), names: { day: require('../../assets/images/maps/kalecik-names-day.webp'), night: require('../../assets/images/maps/kalecik-names-night.webp') } },
  { id: 'morevgin', kind: 'detail', city: 'nusaybin', x: 37046, y: 2704.6, w: 1862.1, h: 1780.4, px: [1490, 1424], day: require('../../assets/images/maps/morevgin-day.webp'), night: require('../../assets/images/maps/morevgin-night.webp'), names: { day: require('../../assets/images/maps/morevgin-names-day.webp'), night: require('../../assets/images/maps/morevgin-names-night.webp') } },
];
