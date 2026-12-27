import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, ScrollView, TextInput, View, type TextStyle } from 'react-native';

import { DRIVES } from '@/art/paths';
import { Button, Header, IconButton, Panorama, PlaceRow, Txt } from '@/components';
import { getOtherCity } from '@/data/cities';
import { useCity, useCityMoment, useContent, useFrame, useMetersTo, usePhase, useProgress, useStatusBar } from '@/hooks';
import { gutter, makeStyles, useTheme } from '@/theme';
import type { Place } from '@/types';
import { formatDistance } from '@/utils/distance';
import { isWarning, openingOf } from '@/utils/host';
import { isRtl } from '@/utils/rtl';
import { matchPlaces } from '@/utils/search';
import { phrase } from '@/utils/text';

/** Odak, kutunun kendi çerçevesinden belli olur; tarayıcının köşeli çizgisi gerekmez. */
const noOutline = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

/** Ne var, neyi gezdim? Tek liste: önce yürünenler, sonra arabayla gidilenler, en sonda gidilmeyip okunanlar. */
export default function PlacesScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const frame = useFrame();
  const s = useStyles();
  const { c, type, mode } = useTheme();
  const { city, cityId } = useCity();
  const { cityName, whatOf, wordsOf } = useContent();
  const { moment } = useCityMoment();
  const phase = usePhase();
  const metersTo = useMetersTo();
  const { seen, stopCount } = useProgress();
  const [query, setQuery] = useState('');
  useStatusBar('ground');
  const rtl = isRtl(i18n.language);
  const searching = query.trim().length > 0;

  const other = getOtherCity(cityId);
  const elsewhere = searching ? matchPlaces(other.places, { query, wordsOf }) : [];
  // Şehirdeyken yakından uzağa; evden bakana önce en bilinenler.
  const found = useMemo(() => {
    const rank = (p: Place) => metersTo(p) ?? (p.isFeatured ? 0 : 1);
    return matchPlaces(city.places, { query, wordsOf }).sort((a, b) => rank(a) - rank(b));
  }, [city.places, query, wordsOf, metersTo]);

  const metaOf = (p: Place) => {
    const opening = openingOf(p, moment);
    if (isWarning(opening)) return { meta: t(`opening.${opening?.kind}`), warn: true };
    const meters = metersTo(p);
    const far = meters ?? DRIVES[p.id];
    return { meta: phrase([whatOf(p), far != null ? formatDistance(far, i18n.language) : t('map.visit', { count: p.estimatedVisitMinutes })], i18n.language) };
  };

  const group = (title: string, places: Place[]) =>
    places.length ? (
      <View style={s.group}>
        <Txt v="heading" heading style={s.groupTitle}>{title}</Txt>
        {places.map((p) => <PlaceRow key={p.id} place={p} {...metaOf(p)} onPress={() => router.push(`/place/${p.id}`)} />)}
      </View>
    ) : null;

  return (
    <View style={s.screen}>
      <Header />
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={s.page}>
        {searching ? null : (
          <>
            <Panorama
              cityId={cityId}
              places={city.places}
              phase={phase}
              seen={seen}
              onSelect={(id) => router.push(`/place/${id}`)}
              width={frame.width}
              height={Math.round(Math.min(210, frame.height * 0.26))}
            />
            <Txt v="ui" c="ink2" style={s.count}>{t(seen.length ? 'places.seen' : 'places.fresh', { count: seen.length, total: stopCount })}</Txt>
          </>
        )}

        <View style={s.field}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('places.find')}
            placeholderTextColor={c.ink3}
            accessibilityLabel={t('places.find')}
            returnKeyType="search"
            autoCorrect={false}
            keyboardAppearance={mode === 'night' ? 'dark' : 'light'}
            style={[s.input, noOutline, { fontFamily: type.ui.fontFamily, textAlign: rtl ? 'right' : 'left', writingDirection: rtl ? 'rtl' : 'ltr' }]}
          />
          {searching ? <IconButton icon="close" label={t('common.clear')} onPress={() => setQuery('')} /> : null}
        </View>

        {searching && !found.length ? <Txt v="read" c="ink2" style={s.none}>{t(elsewhere.length ? 'places.notHere' : 'places.none', { city: cityName(cityId) })}</Txt> : null}
        {group(t('places.onFoot'), found.filter((p) => !p.visit.byCar && !p.visit.storyOnly))}
        {group(t('places.byCar'), found.filter((p) => p.visit.byCar))}
        {group(t('places.toRead'), found.filter((p) => p.visit.storyOnly))}
        {group(cityName(other.id), elsewhere)}

        {searching ? null : (
          <View style={s.story}>
            <Txt v="heading" heading>{t(`story.${cityId}.cardTitle`)}</Txt>
            <Txt v="read">{t(`story.${cityId}.cardBody`)}</Txt>
            <Button label={t('story.open', { city: cityName(cityId) })} kind="quiet" onPress={() => router.push('/story')} style={s.storyButton} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  screen: { flex: 1, backgroundColor: c.ground },
  page: { paddingBottom: 34 },
  count: { paddingHorizontal: gutter, paddingTop: 12 },
  field: { flexDirection: 'row', alignItems: 'center', minHeight: 50, marginHorizontal: gutter, marginTop: 16, paddingStart: 14, borderWidth: 1.5, borderColor: c.ink, backgroundColor: c.raised },
  input: { flex: 1, minWidth: 0, minHeight: 47, paddingVertical: 0, fontSize: 18, color: c.ink },
  none: { paddingHorizontal: gutter, paddingTop: 22 },
  group: { paddingHorizontal: gutter, paddingTop: 28 },
  groupTitle: { paddingBottom: 8, borderBottomWidth: 1.5, borderBottomColor: c.ink },
  story: { gap: 8, paddingHorizontal: gutter, paddingTop: 34 },
  storyButton: { alignSelf: 'flex-start', marginTop: 6 },
}));
