import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, Linking, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, PartnerCredit, Section, TopBar, Txt, Words } from '@/components';
import { CITIES, CITY_IDS } from '@/data/cities';
import { useCity, useContent, useLocation, useProgress, useStatusBar } from '@/hooks';
import { setAppLanguage } from '@/i18n';
import { makeStyles, useTheme, type ThemePreference } from '@/theme';
import type { AppLanguage } from '@/utils/constants';

/** İki şehrin kaynakları, yinelenmeden. */
const SOURCES = CITY_IDS.flatMap((id) => CITIES[id].sources).filter((s, i, all) => all.findIndex((x) => x.url === s.url) === i);

/** Şımmeshındi ailesinin baskıları üzerine inceleme, 2020. */
const PRINTING = 'https://dergipark.org.tr/tr/download/article-file/1264283';

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const s = useStyles();
  const { preference, setPreference } = useTheme();
  const { permission, requestPermission } = useLocation();
  const city = useContent().cityName(useCity().cityId);
  const { seen, doneTaskCount, reset } = useProgress();
  useStatusBar('ground');

  const askReset = () => {
    const body = t('seen.resetBody', { city });
    // Tarayıcıda Alert penceresi yoktur.
    if (Platform.OS === 'web') {
      if (window.confirm(`${t('seen.resetTitle')}\n${body}`)) reset();
      return;
    }
    Alert.alert(t('seen.resetTitle'), body, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('seen.resetConfirm'), style: 'destructive', onPress: reset },
    ]);
  };

  const looks: { value: ThemePreference; label: string }[] = [
    { value: 'day', label: t('settings.lookDay') },
    { value: 'night', label: t('settings.lookNight') },
    { value: 'city', label: t('settings.lookCity') },
  ];
  const languages: { value: AppLanguage; label: string }[] = [
    { value: 'tr', label: t('settings.languageTr') },
    { value: 'en', label: t('settings.languageEn') },
    { value: 'ar', label: t('settings.languageAr') },
  ];

  return (
    <View style={s.screen}>
      <TopBar title={t('settings.title')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 22, paddingBottom: insets.bottom + 20 }}>
        <Section title={t('settings.language')}>
          <Words options={languages} value={i18n.language.split('-')[0] as AppLanguage} onChange={(l) => void setAppLanguage(l)} />
        </Section>

        <Section title={t('settings.look')}>
          <Words options={looks} value={preference} onChange={setPreference} />
          {preference === 'city' ? <Txt v="small" c="ink2">{t('settings.lookHint')}</Txt> : null}
        </Section>

        <Section title={t('settings.location')}>
          <Txt v="read">{t(permission === 'granted' ? 'settings.locationGranted' : 'settings.locationDenied')}</Txt>
          {permission === 'granted' ? null : <Button label={t('city.allowLocation')} kind="link" onPress={() => void requestPermission()} />}
        </Section>

        {seen.length || doneTaskCount ? (
          <Section title={t('settings.visited')}>
            <Button label={t('settings.reset', { city })} kind="link" tone="alert" onPress={askReset} />
          </Section>
        ) : null}

        <Section title={t('settings.about')}>
          <Txt v="read">{t('settings.aboutBody')}</Txt>
          <Button label={t('settings.privacy')} kind="link" onPress={() => router.push('/privacy')} />
          <Txt v="small" c="ink3">{t('settings.version', { version: Constants.expoConfig?.version ?? '' })}</Txt>
        </Section>

        <Section title={t('partner.supportedBy')}>
          <PartnerCredit at="about" />
        </Section>

        <Section title={t('settings.drawing')}>
          <Txt v="read">{t('settings.drawingBody')}</Txt>
          <Source title={t('settings.drawingSource')} url={PRINTING} />
        </Section>

        <Section title={t('settings.sources')}>
          <Txt v="read">{t('settings.sourcesIntro')}</Txt>
          {SOURCES.map(({ title, url }) => <Source key={title} title={title} url={url} />)}
        </Section>
      </ScrollView>
    </View>
  );
}

function Source({ title, url }: { title: string; url?: string }) {
  const s = useStyles();
  return (
    <Pressable onPress={url ? () => void Linking.openURL(url) : undefined} disabled={!url} hitSlop={4} accessibilityRole={url ? 'link' : undefined}>
      <Txt v="ui" c={url ? 'accent' : 'ink2'} style={url ? s.underlined : null}>{title}</Txt>
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  screen: { flex: 1, backgroundColor: c.ground },
  underlined: { textDecorationLine: 'underline' },
}));
