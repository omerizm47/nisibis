/** Bez, mürekkep, tuğla kırmızısı ve aşı boyası. Gölge, degrade ve parlaklık yoktur. */
export type Mode = 'day' | 'night';

export interface Palette {
  ground: string;
  raised: string;
  sunken: string;
  ink: string;
  ink2: string;
  ink3: string;
  line: string;
  /** Yazı ve bağlantı olarak kullanılan vurgu. */
  accent: string;
  /** Gezilen durağın boyası. */
  ochre: string;
  onOchre: string;
  alert: string;
}

export const palettes: Record<Mode, Palette> = {
  day: {
    ground: '#EFE4CE',
    raised: '#F8F0DE',
    sunken: '#E1D1B0',
    ink: '#2B1A10',
    ink2: '#5B432C',
    ink3: '#735A3D',
    line: '#CFBB94',
    accent: '#9A3C1A',
    ochre: '#E2A23F',
    onOchre: '#2B1A10',
    alert: '#98261C',
  },
  night: {
    ground: '#1D110D',
    raised: '#2A1A13',
    sunken: '#36231A',
    ink: '#F3E4C8',
    ink2: '#D2BB97',
    ink3: '#AE9472',
    line: '#4B3427',
    accent: '#EDA65A',
    ochre: '#E9AE50',
    onOchre: '#1D110D',
    alert: '#F2A08A',
  },
};

/** Sayfanın yan payı. */
export const gutter = 20;
