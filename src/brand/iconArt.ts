/** Arayüzde kalan dört işaret; gerisi yazıyla söylenir. 24x24 kutu, yalnızca çizgi. */
export const ICONS = {
  back: 'M15 4L7 12L15 20',
  close: 'M5 5L19 19M19 5L5 19',
  check: 'M4 12.5L9.6 18L20 6',
} as const;

export type IconName = keyof typeof ICONS;
