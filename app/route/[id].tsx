import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Fold, Notes, PlaceRow, RouteOnPrint, Section, TopBar, Txt } from '@/components';
import {
  getRouteById, getRoutePlaces, useBack, useCity, useCityMoment, useContent, useFrame, useOwnCity, usePhase, useProgress, useStatusBar, useWalk,
} from '@/hooks';
import { gutter, makeStyles } from '@/theme';
import type { TourRoute } from '@/types';
import { formatDistance } from '@/utils/distance';
import { openingOf } from '@/utils/host';
import { shareContent } from '@/utils/links';
import { legs, routeHours, troubledStops } from '@/utils/route';
import { commas, phrase } from '@/utils/text';

export default function RouteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const changingCity = useOwnCity('routes', id);
  if (changingCity) return null;
  const route = id ? getRouteById(id) : undefined;
  return route ? <RoutePage route={route} /> : <Missing />;
}

function Missing() {
  const { t } = useTranslation();
  const back = useBack();
  const s = useStyles();
  useStatusBar('ground');
  return (
    <View style={s.missing}>
      <Txt v="title" heading>{t('routes.notFound')}</Txt>
      <Button label={t('common.back')} onPress={back} />
    </View>
  );
}

function RoutePage({ route }: { route: TourRoute }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const frame = useFrame();
  const s = useStyles();
  const phase = usePhase();
  const { cityId } = useCity();
  const { turkish, cityName, nameOf, titleOf, aboutOf } = useContent();
  const { moment } = useCityMoment();
  const { seen } = useProgress();
  const walk = useWalk();
  useStatusBar('ground');

  const stops = useMemo(() => getRoutePlaces(route), [route]);
  const distances = legs(route);
  const total = distances.reduce((a, b) => a + b, 0);
  const byCar = stops.some((p) => p.visit.byCar);
  const trouble = troubledStops(stops, moment);
  const hours = t('routes.hours', { ...routeHours(route) });
  const walking = walk.route?.id === route.id;

  const start = () => {
    walk.startWalk(route.id);
    router.dismissTo({ pathname: '/', params: { ts: String(Date.now()) } });
  };

  return (
    <View style={s.screen}>
      <TopBar onShare={() => void shareContent(t('routes.shareMessage', { title: titleOf(route), city: cityName(cityId), duration: hours }))} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.page}>
        <RouteOnPrint cityId={cityId} stops={stops} phase={phase} seen={seen} width={frame.width} height={Math.round(Math.min(250, frame.height * 0.3))} />
        <View style={s.intro}>
          <Txt v="title" heading>{titleOf(route)}</Txt>
          <Txt v="uiStrong">
            {commas([hours, t('routes.stops', { count: stops.length }), t(byCar ? 'routes.drive' : 'routes.onFoot', { distance: formatDistance(total, i18n.language) })], i18n.language)}
          </Txt>
          <Txt v="read">{aboutOf(route)}</Txt>
          <Txt v="ui" c="ink2">{`${t('routes.best', { when: t(`routes.when_${route.recommendedTime}`) })} ${t(`routes.difficulty_${route.difficulty}`)}`}</Txt>
          {trouble.map(({ place, kind }) => (
            <Txt key={place.id} v="uiStrong" c="alert">{t(kind === 'closedToday' ? 'routes.closedStop' : 'routes.quietStop', { place: nameOf(place) })}</Txt>
          ))}
        </View>

        <Section title={t('routes.order')}>
          <View style={s.ruled}>
            {stops.map((place, i) => {
              const opening = openingOf(place, moment);
              const warn = opening?.kind === 'exterior' || opening?.kind === 'closedToday' || opening?.kind === 'quietToday';
              const meta = warn
                ? t(`opening.${opening.kind}`)
                : !i
                  ? phrase([t('map.visit', { count: place.estimatedVisitMinutes })], i18n.language)
                  : distances[i] < 30
                    ? t('routes.legNear')
                    : t('routes.leg', { distance: formatDistance(distances[i], i18n.language) });
              return <PlaceRow key={place.id} place={place} step={i + 1} meta={meta} warn={warn} onPress={() => router.push(`/place/${place.id}`)} />;
            })}
          </View>
        </Section>

        {turkish && route.safetyNotes.length ? <Section title={t('routes.notes')}><Notes items={route.safetyNotes} /></Section> : null}
        {turkish && route.highlights.length ? <Fold title={t('routes.highlights')}><Notes items={route.highlights} /></Fold> : null}
        {turkish || !(route.safetyNotes.length || route.highlights.length) ? null : (
          <Fold title={t('common.inTurkish')}>
            <Notes items={[...route.safetyNotes, ...route.highlights]} />
          </Fold>
        )}
      </ScrollView>
      <View style={[s.actions, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button label={t(walking ? 'routes.resume' : 'routes.start')} onPress={start} />
      </View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  screen: { flex: 1, backgroundColor: c.ground },
  page: { paddingBottom: 26 },
  missing: { flex: 1, justifyContent: 'center', alignItems: 'flex-start', gap: 20, paddingHorizontal: gutter, backgroundColor: c.ground },
  intro: { paddingHorizontal: gutter, paddingTop: 18, paddingBottom: 30, gap: 8 },
  ruled: { borderTopWidth: 1.5, borderTopColor: c.ink },
  actions: { paddingHorizontal: gutter, paddingTop: 12, backgroundColor: c.ground, borderTopWidth: 1.5, borderTopColor: c.ink },
}));
