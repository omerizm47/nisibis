import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';

import { Header, PinPicture, Txt } from '@/components';
import { getRoutePlaces, useCityMoment, useContent, useFrame, useProgress, useRoutes, useStatusBar, useWalk } from '@/hooks';
import { gutter, makeStyles } from '@/theme';
import type { TourRoute } from '@/types';
import { formatDistance } from '@/utils/distance';
import { hapticLight } from '@/utils/haptics';
import { legs, routeHours, troubledStops } from '@/utils/route';
import { commas } from '@/utils/text';

/** Saatin sütunu. */
const TIME = 58;

/** Tek soru: ne kadar vaktin var? Sefer tarifesi gibi, solda saat, kısadan uzuna. */
export default function RoutesScreen() {
  const { t } = useTranslation();
  const s = useStyles();
  const routes = useRoutes();
  useStatusBar('ground');
  const byTime = [...routes].sort((a, b) => routeHours(a).from - routeHours(b).from);
  return (
    <View style={s.screen}>
      <Header />
      <ScrollView contentContainerStyle={s.page} showsVerticalScrollIndicator={false}>
        <Txt v="title" heading style={s.question}>{t('routes.title')}</Txt>
        {byTime.map((route) => <Entry key={route.id} route={route} />)}
      </ScrollView>
    </View>
  );
}

/** Bir rota: solda süresi, sağda adı ve göreceğin yerlerin haritadaki resimleri. */
function Entry({ route }: { route: TourRoute }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const frame = useFrame();
  const s = useStyles();
  const { nameOf, titleOf } = useContent();
  const { isSeen } = useProgress();
  const { moment } = useCityMoment();
  const walk = useWalk();
  const stops = getRoutePlaces(route);
  const total = legs(route).reduce((a, b) => a + b, 0);
  const trouble = troubledStops(stops, moment)[0];
  const done = stops.filter((p) => isSeen(p.id)).length;
  const walking = walk.route?.id === route.id;
  const byCar = stops.some((p) => p.visit.byCar);
  const { range, count } = routeHours(route);
  // Beş resim bir satıra sığar; her rotada aynı boydadırlar.
  const cell = Math.floor((frame.width - gutter * 2 - TIME - 12 - 4 * 7) / 5);
  const meta = commas([t('routes.stops', { count: stops.length }), t(byCar ? 'routes.drive' : 'routes.onFoot', { distance: formatDistance(total, i18n.language) })], i18n.language);
  return (
    <Pressable
      onPress={() => {
        hapticLight();
        router.push(`/route/${route.id}`);
      }}
      accessibilityRole="button"
      accessibilityLabel={`${t('routes.hours', { range, count })}. ${titleOf(route)}. ${meta}`}
      style={({ pressed }) => [s.entry, pressed && s.pressed]}
    >
      <View style={s.line}>
        <Txt v="title" maxFontSizeMultiplier={1.2} style={s.time}>{range}</Txt>
        <Txt v="heading" style={s.fill}>{titleOf(route)}</Txt>
      </View>
      <View style={s.line}>
        <Txt v="small" c="ink2" maxFontSizeMultiplier={1.2} style={s.time}>{t('routes.hourWord', { count })}</Txt>
        <Txt v="small" c="ink2" style={s.fill}>{meta}</Txt>
      </View>
      <View style={s.under}>
        <View style={s.pictures}>{stops.map((p) => <PinPicture key={p.id} id={p.id} height={cell * 0.86} maxWidth={cell} />)}</View>
        {walking || done ? <Txt v="smallStrong" c="accent">{done === stops.length ? t('routes.done') : t(done ? 'routes.progress' : 'routes.resume', { done, total: stops.length })}</Txt> : null}
        {trouble ? <Txt v="small" c="alert">{t(trouble.kind === 'closedToday' ? 'routes.closedStop' : 'routes.quietStop', { place: nameOf(trouble.place) })}</Txt> : null}
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  screen: { flex: 1, backgroundColor: c.ground },
  page: { paddingBottom: 30 },
  question: { paddingHorizontal: gutter, paddingTop: 20, paddingBottom: 14 },
  entry: { marginHorizontal: gutter, paddingTop: 11, paddingBottom: 18, borderTopWidth: 1.5, borderTopColor: c.ink },
  pressed: { opacity: 0.6 },
  line: { flexDirection: 'row', alignItems: 'baseline', gap: 12 },
  time: { width: TIME, fontVariant: ['lining-nums'] },
  fill: { flex: 1 },
  under: { gap: 2, paddingStart: TIME + 12 },
  pictures: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', columnGap: 7, rowGap: 9, paddingTop: 11, paddingBottom: 4 },
}));
