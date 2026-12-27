// scripts/generate-prints.mjs uretir; elle duzenlenmez.
import type { ImageRequireSource } from 'react-native';
import type { CityId } from '@/types';

export type Phase = 'day' | 'gold' | 'dusk' | 'night';

export interface Piece {
  /** Baskıdaki yeri: [x, y, en, boy]. */
  box: [number, number, number, number];
  source: ImageRequireSource;
}

export interface PrintedStop {
  id: string;
  /** Rota çizgisinin geçtiği yer. */
  x: number;
  y: number;
  /** Gezilen durağın baskının üstüne konan parçası: gündüz ve gün batımı boyası, gece ışığı. */
  day: Piece;
  gold: Piece;
  light: Piece;
}

export interface CityPrint {
  width: number;
  height: number;
  /** Baskı iki parçadır; soldakinin payı. */
  split: number;
  phases: Record<Phase, [ImageRequireSource, ImageRequireSource]>;
  /** Batıdan doğuya. */
  stops: PrintedStop[];
}

export const PRINTS: Record<CityId, CityPrint> = {
  mardin: {
    width: 980,
    height: 430,
    split: 0.5,
    phases: {
      day: [require('../../assets/images/prints/mardin-day-1.webp'), require('../../assets/images/prints/mardin-day-2.webp')],
      gold: [require('../../assets/images/prints/mardin-gold-1.webp'), require('../../assets/images/prints/mardin-gold-2.webp')],
      dusk: [require('../../assets/images/prints/mardin-dusk-1.webp'), require('../../assets/images/prints/mardin-dusk-2.webp')],
      night: [require('../../assets/images/prints/mardin-night-1.webp'), require('../../assets/images/prints/mardin-night-2.webp')],
    },
    stops: [
      {
        id: 'kiziltepe-ulu-camii', x: 50, y: 354,
        day: { box: [15.5, 359, 67.5, 41], source: require('../../assets/images/prints/day-kiziltepe-ulu-camii.webp') },
        gold: { box: [15.5, 359, 67.5, 41], source: require('../../assets/images/prints/gold-kiziltepe-ulu-camii.webp') },
        light: { box: [16.3, 359.8, 66, 39.5], source: require('../../assets/images/prints/light-kiziltepe-ulu-camii.webp') },
      },
      {
        id: 'kasimiye-medresesi', x: 132, y: 320,
        day: { box: [102, 327.8, 64.8, 39.8], source: require('../../assets/images/prints/day-kasimiye-medresesi.webp') },
        gold: { box: [102, 327.8, 64.8, 39.8], source: require('../../assets/images/prints/gold-kasimiye-medresesi.webp') },
        light: { box: [102.8, 328.5, 63.5, 38.3], source: require('../../assets/images/prints/light-kasimiye-medresesi.webp') },
      },
      {
        id: 'kirklar-kilisesi', x: 240, y: 266,
        day: { box: [208, 274.3, 67, 66.3], source: require('../../assets/images/prints/day-kirklar-kilisesi.webp') },
        gold: { box: [208, 274.3, 67, 66.3], source: require('../../assets/images/prints/gold-kirklar-kilisesi.webp') },
        light: { box: [185.5, 274.8, 89, 124.3], source: require('../../assets/images/prints/light-kirklar-kilisesi.webp') },
      },
      {
        id: 'latifiye-camii', x: 302, y: 288,
        day: { box: [222.8, 293.5, 90.8, 112.5], source: require('../../assets/images/prints/day-latifiye-camii.webp') },
        gold: { box: [222.8, 293.5, 90.8, 112.5], source: require('../../assets/images/prints/gold-latifiye-camii.webp') },
        light: { box: [223.5, 231.8, 96, 174.3], source: require('../../assets/images/prints/light-latifiye-camii.webp') },
      },
      {
        id: 'mardin-muzesi', x: 346, y: 272,
        day: { box: [329, 281.5, 83, 60], source: require('../../assets/images/prints/day-mardin-muzesi.webp') },
        gold: { box: [329, 281.5, 83, 60], source: require('../../assets/images/prints/gold-mardin-muzesi.webp') },
        light: { box: [329.8, 223.8, 94, 176], source: require('../../assets/images/prints/light-mardin-muzesi.webp') },
      },
      {
        id: 'cumhuriyet-meydani', x: 372, y: 354,
        day: { box: [324.3, 363.8, 92.3, 18.8], source: require('../../assets/images/prints/day-cumhuriyet-meydani.webp') },
        gold: { box: [324.3, 363.8, 92.3, 18.8], source: require('../../assets/images/prints/gold-cumhuriyet-meydani.webp') },
        light: { box: [317, 223.3, 99, 173.5], source: require('../../assets/images/prints/light-cumhuriyet-meydani.webp') },
      },
      {
        id: 'mardin-ulu-camii', x: 440, y: 240,
        day: { box: [429.5, 237.3, 109.5, 145.8], source: require('../../assets/images/prints/day-mardin-ulu-camii.webp') },
        gold: { box: [429.5, 237.3, 109.5, 145.8], source: require('../../assets/images/prints/gold-mardin-ulu-camii.webp') },
        light: { box: [421.8, 224.8, 116.5, 174.3], source: require('../../assets/images/prints/light-mardin-ulu-camii.webp') },
      },
      {
        id: 'zinciriye-medresesi', x: 512, y: 206,
        day: { box: [453, 213.3, 97.3, 57.5], source: require('../../assets/images/prints/day-zinciriye-medresesi.webp') },
        gold: { box: [453, 213.3, 97.3, 57.5], source: require('../../assets/images/prints/gold-zinciriye-medresesi.webp') },
        light: { box: [453.5, 214, 96, 182.8], source: require('../../assets/images/prints/light-zinciriye-medresesi.webp') },
      },
      {
        id: 'mardin-kalesi', x: 512, y: 126,
        day: { box: [281.3, 131.5, 446.5, 97.8], source: require('../../assets/images/prints/day-mardin-kalesi.webp') },
        gold: { box: [281.3, 131.5, 446.5, 97.8], source: require('../../assets/images/prints/gold-mardin-kalesi.webp') },
        light: { box: [282, 132.3, 445, 96.8], source: require('../../assets/images/prints/light-mardin-kalesi.webp') },
      },
      {
        id: 'abbaralar', x: 590, y: 284,
        day: { box: [563.8, 292.3, 53.3, 48], source: require('../../assets/images/prints/day-abbaralar.webp') },
        gold: { box: [563.8, 292.3, 53.3, 48], source: require('../../assets/images/prints/gold-abbaralar.webp') },
        light: { box: [554.8, 223.3, 61.5, 150.5], source: require('../../assets/images/prints/light-abbaralar.webp') },
      },
      {
        id: 'revakli-carsi', x: 610, y: 367,
        day: { box: [554, 374.3, 112.5, 32.8], source: require('../../assets/images/prints/day-revakli-carsi.webp') },
        gold: { box: [554, 374.3, 112.5, 32.8], source: require('../../assets/images/prints/gold-revakli-carsi.webp') },
        light: { box: [554.8, 224.5, 111, 181.8], source: require('../../assets/images/prints/light-revakli-carsi.webp') },
      },
      {
        id: 'sehidiye-medresesi', x: 638, y: 194,
        day: { box: [627, 193.3, 69.3, 128.3], source: require('../../assets/images/prints/day-sehidiye-medresesi.webp') },
        gold: { box: [627, 193.3, 69.3, 128.3], source: require('../../assets/images/prints/gold-sehidiye-medresesi.webp') },
        light: { box: [627.8, 193.8, 80.8, 202.5], source: require('../../assets/images/prints/light-sehidiye-medresesi.webp') },
      },
      {
        id: 'sakip-sabanci-kent-muzesi', x: 748, y: 320,
        day: { box: [699.3, 327.5, 97.8, 33.3], source: require('../../assets/images/prints/day-sakip-sabanci-kent-muzesi.webp') },
        gold: { box: [699.3, 327.5, 97.8, 33.3], source: require('../../assets/images/prints/gold-sakip-sabanci-kent-muzesi.webp') },
        light: { box: [699, 245.8, 97.3, 153.3], source: require('../../assets/images/prints/light-sakip-sabanci-kent-muzesi.webp') },
      },
      {
        id: 'deyrulzafaran-manastiri', x: 880, y: 296,
        day: { box: [843.8, 303.3, 70.8, 53.3], source: require('../../assets/images/prints/day-deyrulzafaran-manastiri.webp') },
        gold: { box: [843.8, 303.3, 70.8, 53.3], source: require('../../assets/images/prints/gold-deyrulzafaran-manastiri.webp') },
        light: { box: [844.5, 304, 69.3, 51.8], source: require('../../assets/images/prints/light-deyrulzafaran-manastiri.webp') },
      },
      {
        id: 'dara-antik-kenti', x: 950, y: 364,
        day: { box: [916.3, 374, 63.8, 31.8], source: require('../../assets/images/prints/day-dara-antik-kenti.webp') },
        gold: { box: [916.3, 374, 63.8, 31.8], source: require('../../assets/images/prints/gold-dara-antik-kenti.webp') },
        light: { box: [917, 374.8, 63, 30.3], source: require('../../assets/images/prints/light-dara-antik-kenti.webp') },
      },
    ],
  },
  nusaybin: {
    width: 780,
    height: 460,
    split: 0.5,
    phases: {
      day: [require('../../assets/images/prints/nusaybin-day-1.webp'), require('../../assets/images/prints/nusaybin-day-2.webp')],
      gold: [require('../../assets/images/prints/nusaybin-gold-1.webp'), require('../../assets/images/prints/nusaybin-gold-2.webp')],
      dusk: [require('../../assets/images/prints/nusaybin-dusk-1.webp'), require('../../assets/images/prints/nusaybin-dusk-2.webp')],
      night: [require('../../assets/images/prints/nusaybin-night-1.webp'), require('../../assets/images/prints/nusaybin-night-2.webp')],
    },
    stops: [
      {
        id: 'zeynel-abidin-camii', x: 122, y: 148,
        day: { box: [104.5, 154.5, 127.5, 272], source: require('../../assets/images/prints/day-zeynel-abidin-camii.webp') },
        gold: { box: [104.5, 154.5, 127.5, 272], source: require('../../assets/images/prints/gold-zeynel-abidin-camii.webp') },
        light: { box: [0, 155.3, 231.3, 270.5], source: require('../../assets/images/prints/light-zeynel-abidin-camii.webp') },
      },
      {
        id: 'barsi-parki', x: 246, y: 334,
        day: { box: [203.3, 362.3, 90, 39.5], source: require('../../assets/images/prints/day-barsi-parki.webp') },
        gold: { box: [203.3, 362.3, 90, 39.5], source: require('../../assets/images/prints/gold-barsi-parki.webp') },
        light: { box: [188.5, 350, 104, 51.8], source: require('../../assets/images/prints/light-barsi-parki.webp') },
      },
      {
        id: 'kultur-inanc-parki', x: 268, y: 396,
        day: { box: [238.3, 402, 62.3, 28.5], source: require('../../assets/images/prints/day-kultur-inanc-parki.webp') },
        gold: { box: [238.3, 402, 62.3, 28.5], source: require('../../assets/images/prints/gold-kultur-inanc-parki.webp') },
        light: { box: [238.8, 350.8, 67.3, 79], source: require('../../assets/images/prints/light-kultur-inanc-parki.webp') },
      },
      {
        id: 'mor-yakup-kilisesi', x: 366, y: 330,
        day: { box: [293.8, 341.5, 155.8, 88.3], source: require('../../assets/images/prints/day-mor-yakup-kilisesi.webp') },
        gold: { box: [293.8, 341.5, 155.8, 88.3], source: require('../../assets/images/prints/gold-mor-yakup-kilisesi.webp') },
        light: { box: [294.5, 342.3, 154.3, 86.8], source: require('../../assets/images/prints/light-mor-yakup-kilisesi.webp') },
      },
      {
        id: 'kacakcilar-carsisi', x: 474, y: 358,
        day: { box: [433.8, 364, 83.5, 48.5], source: require('../../assets/images/prints/day-kacakcilar-carsisi.webp') },
        gold: { box: [433.8, 364, 83.5, 48.5], source: require('../../assets/images/prints/gold-kacakcilar-carsisi.webp') },
        light: { box: [423.8, 349.5, 94.3, 62.3], source: require('../../assets/images/prints/light-kacakcilar-carsisi.webp') },
      },
      {
        id: 'guzel-ticaret', x: 550, y: 360,
        day: { box: [527.5, 368.5, 43.5, 36], source: require('../../assets/images/prints/day-guzel-ticaret.webp') },
        gold: { box: [527.5, 368.5, 43.5, 36], source: require('../../assets/images/prints/gold-guzel-ticaret.webp') },
        light: { box: [517, 350.5, 53.3, 53.3], source: require('../../assets/images/prints/light-guzel-ticaret.webp') },
      },
      {
        id: 'nusaybin-suriye-siniri', x: 578, y: 420,
        day: { box: [547.3, 402.5, 63, 35], source: require('../../assets/images/prints/day-nusaybin-suriye-siniri.webp') },
        gold: { box: [547.3, 402.5, 63, 35], source: require('../../assets/images/prints/gold-nusaybin-suriye-siniri.webp') },
        light: { box: [548, 403.3, 61.5, 33.5], source: require('../../assets/images/prints/light-nusaybin-suriye-siniri.webp') },
      },
      {
        id: 'girnavaz-hoyugu', x: 592, y: 342,
        day: { box: [546, 323.3, 91.8, 47.3], source: require('../../assets/images/prints/day-girnavaz-hoyugu.webp') },
        gold: { box: [546, 323.3, 91.8, 47.3], source: require('../../assets/images/prints/gold-girnavaz-hoyugu.webp') },
        light: { box: [547, 324, 89.8, 45.8], source: require('../../assets/images/prints/light-girnavaz-hoyugu.webp') },
      },
      {
        id: 'kalecik', x: 593, y: 258,
        day: { box: [551.8, 244.3, 77, 48], source: require('../../assets/images/prints/day-kalecik.webp') },
        gold: { box: [551.8, 244.3, 77, 48], source: require('../../assets/images/prints/gold-kalecik.webp') },
        light: { box: [552.5, 245, 75.3, 46.5], source: require('../../assets/images/prints/light-kalecik.webp') },
      },
      {
        id: 'cagcag-deresi', x: 636, y: 370,
        day: { box: [601.8, 379.5, 68.5, 18.5], source: require('../../assets/images/prints/day-cagcag-deresi.webp') },
        gold: { box: [601.8, 379.5, 68.5, 18.5], source: require('../../assets/images/prints/gold-cagcag-deresi.webp') },
        light: { box: [602.5, 351.5, 169.8, 46], source: require('../../assets/images/prints/light-cagcag-deresi.webp') },
      },
      {
        id: 'beyazsu', x: 676, y: 308,
        day: { box: [633.3, 334.3, 93.8, 54.3], source: require('../../assets/images/prints/day-beyazsu.webp') },
        gold: { box: [633.3, 334.3, 93.8, 54.3], source: require('../../assets/images/prints/gold-beyazsu.webp') },
        light: { box: [633.3, 334.8, 93.3, 53], source: require('../../assets/images/prints/light-beyazsu.webp') },
      },
      {
        id: 'mor-evgin-manastiri', x: 744, y: 288,
        day: { box: [711.8, 257.8, 65.5, 46.3], source: require('../../assets/images/prints/day-mor-evgin-manastiri.webp') },
        gold: { box: [711.8, 257.8, 65.5, 46.3], source: require('../../assets/images/prints/gold-mor-evgin-manastiri.webp') },
        light: { box: [712.5, 258.8, 64, 44.8], source: require('../../assets/images/prints/light-mor-evgin-manastiri.webp') },
      },
    ],
  },
};
