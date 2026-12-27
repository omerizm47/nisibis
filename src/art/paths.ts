// scripts/generate-paths.mjs uretir; elle duzenlenmez. Veri: © OpenStreetMap contributors (ODbL).
import type { ImageRequireSource } from 'react-native';

/** Rotanın haritaya basılı izi. Yeri düzlemde, metre. */
export interface PathSheet {
  x: number;
  y: number;
  w: number;
  h: number;
  px: [number, number];
  source: ImageRequireSource;
}

export interface RoutePath {
  /** Duraktan durağa, sokaklardan ölçülen yol, metre. */
  legs: number[];
  /** Yöreden, yoldan, şehirden ve sokaktan bakınca. */
  far?: PathSheet;
  mid?: PathSheet;
  town?: PathSheet;
  near?: PathSheet;
}

export const ROUTE_PATHS: Record<string, RoutePath> = {
  'mardin-eski-sehir-tam-kesif': { legs: [17, 235, 188, 457, 204, 226, 274, 12, 565], town: { x: -21947.3, y: -12783.5, w: 1229.5, h: 272.9, px: [946, 210], source: require('../../assets/images/paths/mardin-eski-sehir-tam-kesif-town.webp') }, near: { x: -21933.1, y: -12769.4, w: 1201.2, h: 244.6, px: [1937, 395], source: require('../../assets/images/paths/mardin-eski-sehir-tam-kesif-near.webp') } },
  'mardin-hizli-tur-2-saat': { legs: [425, 204], town: { x: -21483.3, y: -12755.7, w: 327.5, h: 235, px: [252, 181], source: require('../../assets/images/paths/mardin-hizli-tur-2-saat-town.webp') }, near: { x: -21469.1, y: -12741.5, w: 299.2, h: 206.7, px: [483, 333], source: require('../../assets/images/paths/mardin-hizli-tur-2-saat-near.webp') } },
  'mardin-kultur-inanc-rotasi': { legs: [619, 188, 1807, 8798], far: { x: -23925.2, y: -13790.8, w: 8121, h: 3546.3, px: [185, 81], source: require('../../assets/images/paths/mardin-kultur-inanc-rotasi-far.webp') }, mid: { x: -23334.8, y: -13200.4, w: 6940.2, h: 2365.5, px: [302, 103], source: require('../../assets/images/paths/mardin-kultur-inanc-rotasi-mid.webp') }, town: { x: -22417.3, y: -13339.8, w: 1574.6, h: 1499.2, px: [1211, 1153], source: require('../../assets/images/paths/mardin-kultur-inanc-rotasi-town.webp') }, near: { x: -22417.3, y: -13339.8, w: 1574.6, h: 1499.2, px: [2040, 1942], source: require('../../assets/images/paths/mardin-kultur-inanc-rotasi-near.webp') } },
  'mardin-carsi-zanaat-rotasi': { legs: [226, 265, 12], town: { x: -21216.1, y: -12783.5, w: 498.4, h: 187.1, px: [383, 144], source: require('../../assets/images/paths/mardin-carsi-zanaat-rotasi-town.webp') }, near: { x: -21201.9, y: -12769.4, w: 470, h: 158.8, px: [758, 256], source: require('../../assets/images/paths/mardin-carsi-zanaat-rotasi-near.webp') } },
  'mardin-sehir-disi-rotasi': { legs: [30547, 36681], far: { x: -36176, y: -11868.9, w: 34037.5, h: 19145.7, px: [774, 435], source: require('../../assets/images/paths/mardin-sehir-disi-rotasi-far.webp') }, mid: { x: -35585.6, y: -11278.5, w: 32856.7, h: 17964.9, px: [1429, 781], source: require('../../assets/images/paths/mardin-sehir-disi-rotasi-mid.webp') } },
  'mardin-fotograf-rotasi': { legs: [343, 265, 1046], town: { x: -21782.4, y: -12781.2, w: 1060.3, h: 200.8, px: [816, 154], source: require('../../assets/images/paths/mardin-fotograf-rotasi-town.webp') }, near: { x: -21768.3, y: -12767, w: 1031.9, h: 172.5, px: [1664, 278], source: require('../../assets/images/paths/mardin-fotograf-rotasi-near.webp') } },
  'merkez-ultimate-rotasi': { legs: [118, 125, 534, 116, 290], town: { x: 20677.2, y: 14369.1, w: 334.4, h: 475.6, px: [257, 366], source: require('../../assets/images/paths/nusaybin-merkez-ultimate-rotasi-town.webp') }, near: { x: 20691.4, y: 14383.3, w: 306.1, h: 447.3, px: [494, 721], source: require('../../assets/images/paths/nusaybin-merkez-ultimate-rotasi-near.webp') } },
  'hizli-tur-2-saat': { legs: [118, 285], town: { x: 20733.7, y: 14557.3, w: 171.7, h: 271.8, px: [132, 209], source: require('../../assets/images/paths/nusaybin-hizli-tur-2-saat-town.webp') }, near: { x: 20747.9, y: 14571.5, w: 143.4, h: 243.5, px: [231, 393], source: require('../../assets/images/paths/nusaybin-hizli-tur-2-saat-near.webp') } },
  'kultur-inanc-rotasi': { legs: [118, 125], town: { x: 20733.7, y: 14728.3, w: 158.4, h: 116.4, px: [122, 90], source: require('../../assets/images/paths/nusaybin-kultur-inanc-rotasi-town.webp') }, near: { x: 20747.9, y: 14742.5, w: 130.1, h: 88, px: [210, 142], source: require('../../assets/images/paths/nusaybin-kultur-inanc-rotasi-near.webp') } },
  'carsi-lezzet-rotasi': { legs: [1337, 1289], town: { x: 20787.8, y: 13451.1, w: 439.6, h: 1179, px: [338, 907], source: require('../../assets/images/paths/nusaybin-carsi-lezzet-rotasi-town.webp') }, near: { x: 20801.9, y: 13465.3, w: 411.3, h: 1150.6, px: [663, 1856], source: require('../../assets/images/paths/nusaybin-carsi-lezzet-rotasi-near.webp') } },
  'fotograf-rotasi': { legs: [1289, 22604], far: { x: 19751.3, y: -3685.3, w: 12363.1, h: 18986.5, px: [281, 432], source: require('../../assets/images/paths/nusaybin-fotograf-rotasi-far.webp') }, mid: { x: 20341.7, y: -3094.9, w: 11182.3, h: 17805.7, px: [486, 774], source: require('../../assets/images/paths/nusaybin-fotograf-rotasi-mid.webp') }, town: { x: 20317.8, y: 12781.1, w: 1356.5, h: 2409.1, px: [1043, 1853], source: require('../../assets/images/paths/nusaybin-fotograf-rotasi-town.webp') }, near: { x: 20317.8, y: 12781.1, w: 1356.5, h: 2409.1, px: [1149, 2040], source: require('../../assets/images/paths/nusaybin-fotograf-rotasi-near.webp') } },
  'yarim-gun-kesif': { legs: [118, 282, 22890], far: { x: 19751.3, y: -3685.3, w: 12363.1, h: 19276.4, px: [281, 438], source: require('../../assets/images/paths/nusaybin-yarim-gun-kesif-far.webp') }, mid: { x: 20341.7, y: -3094.9, w: 11182.3, h: 18095.6, px: [486, 787], source: require('../../assets/images/paths/nusaybin-yarim-gun-kesif-mid.webp') }, town: { x: 20263.7, y: 13890.9, w: 1111.7, h: 1608.2, px: [855, 1237], source: require('../../assets/images/paths/nusaybin-yarim-gun-kesif-town.webp') }, near: { x: 20263.7, y: 13890.9, w: 1111.7, h: 1608.2, px: [1410, 2040], source: require('../../assets/images/paths/nusaybin-yarim-gun-kesif-near.webp') } },
  'sehir-disi-tam-gun': { legs: [11475, 36661], far: { x: 19819.3, y: 2798.4, w: 20806.2, h: 10937, px: [473, 249], source: require('../../assets/images/paths/nusaybin-sehir-disi-tam-gun-far.webp') }, mid: { x: 20409.7, y: 3388.8, w: 19625.4, h: 9756.2, px: [853, 424], source: require('../../assets/images/paths/nusaybin-sehir-disi-tam-gun-mid.webp') } },
};

/** Arabayla gidilen yerlerin şehir merkezinden yoldan uzaklığı, metre. */
export const DRIVES: Record<string, number> = {
  'kasimiye-medresesi': 1847,
  'deyrulzafaran-manastiri': 7015,
  'dara-antik-kenti': 34042,
  'kiziltepe-ulu-camii': 23815,
  'beyazsu': 22604,
  'mor-evgin-manastiri': 30527,
  'girnavaz-hoyugu': 5363,
  'kalecik': 10550,
};
