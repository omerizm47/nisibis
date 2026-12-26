import { phaseAt, type Phase } from '@/art/print';
import { useCityMoment } from './useHost';

/** Şehrin şu anki baskısı: gündüz, gün batımı, alacakaranlık ya da gece. */
export const usePhase = (): Phase => phaseAt(useCityMoment().light.altitude);
