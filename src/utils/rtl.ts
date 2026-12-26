/**
 * Seçili dil sağdan sola mı yazılır? Yön telefonun ayarına değil uygulamanın diline
 * bağlıdır: kök görünüm `direction` ile çevrilir, yeniden başlatma gerekmez.
 */
export function isRtl(language: string): boolean {
  return language.split('-')[0] === 'ar';
}
