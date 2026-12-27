/** Bilgileri virgülle dizer, boş olanları atlar. Arapçanın virgülü ayrıdır. */
export function commas(parts: readonly (string | null | undefined)[], language: string): string {
  return parts.filter(Boolean).join(language.startsWith('ar') ? '، ' : ', ');
}

/**
 * Bilgileri tek cümle gibi dizer: ilki büyük harfle başlar, ötekiler küçükle. Türkçenin i'si ayrı büyür.
 * Kesmeyle ek alan sözcük özel addır ("Nusaybin’den"), küçülmez.
 */
export function phrase(parts: readonly (string | null | undefined)[], language: string): string {
  const tr = language.startsWith('tr');
  const upper = (ch: string) => (tr && ch === 'i' ? 'İ' : ch.toUpperCase());
  const lower = (ch: string) => (tr && ch === 'İ' ? 'i' : tr && ch === 'I' ? 'ı' : ch.toLowerCase());
  return commas(parts.filter(Boolean).map((p, i) => (i && !/^[^\s’]+’/.test(p!) ? lower : i ? String : upper)(p![0]) + p!.slice(1)), language);
}

/** Veride "08:30" yazan saati dile göre yazar: Türkçede "08.30". */
export function localClock(clock: string, language?: string): string {
  return (language ?? 'tr').startsWith('tr') ? clock.replace(':', '.') : clock;
}

/**
 * Aramada karşılaştırma için metni sadeleştirir: Türkçe şapkaları ve büyük/küçük
 * farkını kaldırır. Telefonda çoğu kişi şapkasız yazdığı için "sehidiye"
 * yazan "Şehidiye"yi, "carsi" yazan "Çarşı"yı bulabilsin diye gerekli.
 *
 * Eşleme açıkça yazıldı: `String.normalize` Hermes'te her sürümde bulunmuyor
 * ve arama yolunda bir istisna Keşfet ekranını komple düşürürdü.
 */
const ARAMA_KATLAMA: Record<string, string> = {
  ç: 'c', Ç: 'c',
  ğ: 'g', Ğ: 'g',
  ı: 'i', İ: 'i',
  ö: 'o', Ö: 'o',
  ş: 's', Ş: 's',
  ü: 'u', Ü: 'u',
  â: 'a', Â: 'a',
  î: 'i', Î: 'i',
  û: 'u', Û: 'u',
  '’': "'",
};

export function foldForSearch(value: string): string {
  let out = '';
  for (const ch of value) {
    out += ARAMA_KATLAMA[ch] ?? ch;
  }
  return out.toLowerCase();
}
