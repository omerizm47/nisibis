import type { PlaceVisit } from '@/types';

/**
 * "Gitmeden bil" bölümünde kıyafet, saat ve kapalı gün zaten cetvelde yazar.
 * Aynı şeyi söyleyen serbest metin notu ikinci kez gösterilmez; başka bir bilgi de
 * taşıyan not olduğu gibi kalır.
 */
export function notesBeyondSummary(notes: string[], visit: PlaceVisit): string[] {
  const said: RegExp[] = [];
  if (visit.modestDress) said.push(/kıyafet|omuz/i);
  if (visit.shoesOff) said.push(/ayakkab/i);
  if (visit.headscarf) said.push(/başörtüsü/i);
  if (visit.worship) said.push(/^aktif bir camidir|namaz vakit|^ayin sırasında/i);
  if (visit.hours) said.push(/^ziyaret saatleri \d|^gişe /i);
  if (visit.closedDays) said.push(/günleri kapalıdır/i);
  if (visit.quietDays) said.push(/dükkan kapalıdır/i);
  return notes.filter((note) => !note.split(/[,;]/).every((part) => said.some((r) => r.test(part.trim()))));
}
