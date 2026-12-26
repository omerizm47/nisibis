import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { gutter, makeStyles } from '@/theme';
import type { CityId } from '@/types';
import { Button } from './Button';
import { CitySwitch } from './CitySwitch';

export const HEADER = 50;

/** Dört sayfanın üstü: solda iki şehir, sağda ayarlar. Yeri ve boyu hiçbirinde değişmez. */
export function Header({ onTravel }: { onTravel?: (to: CityId) => void }) {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const s = useStyles();
  return (
    <View style={[s.bar, { height: insets.top + HEADER, paddingTop: insets.top }]}>
      <CitySwitch onTravel={onTravel} />
      <Button label={t('settings.title')} kind="link" onPress={() => router.push('/settings')} style={s.end} />
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  bar: {
    flexDirection: 'row', alignItems: 'stretch', justifyContent: 'space-between', gap: 16, paddingHorizontal: gutter,
    backgroundColor: c.ground, borderBottomWidth: 1.5, borderBottomColor: c.ink,
  },
  end: { alignSelf: 'center' },
}));
