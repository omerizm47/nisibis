import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Notes, TopBar, Txt } from '@/components';
import { useStatusBar } from '@/hooks';
import { gutter, makeStyles } from '@/theme';

const PROMISES = ['locationOnlyInApp', 'noServer', 'noPersonalData', 'noAccount', 'free'] as const;

export default function PrivacyScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const s = useStyles();
  useStatusBar('ground');
  return (
    <View style={s.screen}>
      <TopBar title={t('privacy.title')} />
      <ScrollView contentContainerStyle={{ gap: 18, paddingTop: 22, paddingBottom: insets.bottom + 32, paddingHorizontal: gutter }}>
        <Txt v="lead">{t('privacy.intro')}</Txt>
        <Notes items={PROMISES.map((key) => t(`privacy.${key}`))} />
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((c) => ({ screen: { flex: 1, backgroundColor: c.ground } }));
