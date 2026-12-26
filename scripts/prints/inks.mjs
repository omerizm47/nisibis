// Boya takimlari. `lineAt`: gok cizgisinin cizimdeki yuksekligine gore kalinligi.

/** Bez. Sayfanin zemini de budur (src/theme/palette.ts); baski sayfaya eksiz oturur. */
export const CLOTH = '#EFE4CE';

export const INKS = {
  day: {
    base: CLOTH, key: '#2B1A10', line: '#E6B566', lineAt: (y) => 0.66 - (y - 46) / 300,
    ridgeFar: '#EBD6AC', ridgeNear: '#E4C893', slope: '#DDBB84', wall: CLOTH, wall2: '#E9D0A0', blank: CLOTH, mark: '#E2A23F', dome: '#BC4B28',
    rock: '#BF5631', crag: '#DE9468', light: '#D9D3A2', tree: '#8E9450', plain: '#E2BE82', plainDark: '#D8AE6C', field: '#A3A25C', water: '#5E9A8E',
    cloth: '#B4452A', bare: '#F8F0DE', glow: '#2B1A10', stars: null,
  },
  gold: {
    base: '#F5D7A2', key: '#2B140C', line: '#D8692F', lineAt: (y) => 0.7 - (y - 46) / 260,
    ridgeFar: '#E9B377', ridgeNear: '#DB9A60', slope: '#CE884F', wall: '#F8E4BB', wall2: '#F0C07E', blank: '#FAE9C6', mark: '#E98F2B', dome: '#A83A1E',
    rock: '#B34326', crag: '#DE8A55', light: '#C9BE7C', tree: '#7E7A3C', plain: '#D8995E', plainDark: '#C78446', field: '#8F8245', water: '#548A7E',
    cloth: '#A23822', bare: '#FBEAC8', glow: '#2B140C', stars: null,
  },
  dusk: {
    base: '#E59E67', key: '#230F0B', line: '#7C382E', lineAt: (y) => 1.22 - (y - 46) / 200,
    ridgeFar: '#A05A45', ridgeNear: '#8D4A3A', slope: '#824334', wall: '#BE8A68', wall2: '#A46C4E', blank: '#B7805D', mark: '#B7805D', dome: '#8C3A29',
    rock: '#8E3827', crag: '#B0583C', light: '#7A6E42', tree: '#565031', plain: '#874C38', plainDark: '#713C2D', field: '#625935', water: '#547067',
    cloth: '#87291C', bare: '#D8A67F', glow: '#FFD892', stars: '#F6D3A0',
  },
  night: {
    base: '#94522F', key: '#150A09', line: '#2A181B', lineAt: (y) => 1.32 - (y - 46) / 205,
    ridgeFar: '#432824', ridgeNear: '#38211E', slope: '#3C241F', wall: '#6A4739', wall2: '#553729', blank: '#624234', mark: '#624234', dome: '#4E2A21',
    rock: '#532A20', crag: '#6E3C2C', light: '#433C24', tree: '#2D2819', plain: '#33211B', plainDark: '#2A1916', field: '#302A1B', water: '#2F4B47',
    cloth: '#6E2A1D', bare: '#93705A', glow: '#FFD892', stars: '#F3DEB2',
  },
};
/** Isigi yanan durak. */
export const LIT = {
  key: '#1E0F09', wall: '#EFC27A', wall2: '#E3A94F', blank: '#ECB75E', mark: '#ECB75E', dome: '#D0632F', rock: '#C46539', crag: '#E59A66', light: '#B9AC63',
  tree: '#8C8547', plain: '#D9A45C', plainDark: '#C98F48', field: '#8C8547', water: '#6BA295', cloth: '#D4552F', bare: '#F6E0B2', glow: '#FFF0C6',
  slope: '#A8703F', ridgeFar: '#A8703F', ridgeNear: '#A8703F',
};

/**
 * Harita. Çizgisi durakların resminden açıktır: önce yapılar ve adları okunur, sokaklar arkada kalır.
 */
export const MAP_DAY = {
  base: CLOTH, key: '#A98353', yard: '#E9DABB', field: '#E8DBB0', green: '#D5D3A2', slopeTone: '#E9D6AE', rock: '#DDBB92', rockLight: '#E2BE98', stroke: '#D6C29B', water: '#8DB7AA',
  hill: '#E6CFA0', hill2: '#DEC28E', street: '#F8F1E0', main: '#FBF4E3', wall: '#EBD9B4', wall2: '#E4CC9C', wall3: '#DDBF88', mark: '#D98F35', tree: '#AEB27C', border: '#B0624A',
  word: '#5B432C', halo: '#F6EEDC',
};
export const MAP_NIGHT = {
  base: '#271812', key: '#7E583C', yard: '#33211A', field: '#30231A', green: '#2F2D1D', slopeTone: '#33221A', rock: '#48301F', rockLight: '#664332', stroke: '#3F2B1F', water: '#35554E',
  hill: '#3A271D', hill2: '#432D21', street: '#1D110C', main: '#6A4A33', wall: '#4A3124', wall2: '#553929', wall3: '#5F412E', mark: '#C98338', tree: '#3E3D27', border: '#A3604B',
  word: '#DCC4A0', halo: '#271812',
};
