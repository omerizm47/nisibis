import { useTranslation } from 'react-i18next';
import { Image, StyleSheet, View } from 'react-native';

import { palettes } from '@/theme';
import { Txt } from './Txt';

/** Amblem derneğin kendi renkleriyle durur, temaya göre boyanmaz. */
const EMBLEM = require('../../assets/nustod.webp');

const SIZE = { opening: 88, foot: 54, about: 92 } as const;

interface PartnerCreditProps {
  /** opening: açılışta, ortalı. foot: ilk ekranda haritanın altında. about: Ayarlar'da, sloganıyla. */
  at: keyof typeof SIZE;
}

/** Nisibis'i destekleyen dernek: Nusaybin Turizm İşletmeleri ve Otelciler Derneği. */
export function PartnerCredit({ at }: PartnerCreditProps) {
  const { t } = useTranslation();
  const opening = at === 'opening';
  // Açılış, telefonun kendi açılış ekranının açık zeminindedir; gece yüzünde de koyu yazılır.
  const [ink, ink2] = opening ? [palettes.day.ink, palettes.day.ink2] : ['ink', 'ink2'];
  const align = opening ? styles.centered : null;
  return (
    <View accessible style={opening ? styles.column : styles.row}>
      <Image source={EMBLEM} fadeDuration={0} style={{ width: SIZE[at], height: SIZE[at] }} />
      <View style={opening ? null : styles.text}>
        {at === 'about' ? null : <Txt v="uiStrong" c={ink} maxFontSizeMultiplier={1.2} style={align}>{t('partner.supportedBy')}</Txt>}
        <Txt v={at === 'about' ? 'uiStrong' : 'small'} c={at === 'about' ? ink : ink2} maxFontSizeMultiplier={at === 'about' ? 1.5 : 1.2} style={align}>{t('partner.fullName')}</Txt>
        {at === 'about' ? <Txt v="read" c={ink2} style={styles.motto}>{t('partner.tagline')}</Txt> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  column: { alignItems: 'center', gap: 10 },
  text: { flex: 1 },
  centered: { textAlign: 'center' },
  motto: { marginTop: 4 },
});
