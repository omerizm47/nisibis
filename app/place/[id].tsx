import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DRIVES } from '@/art/paths';
import { Button, Fold, LeadPhoto, Notes, PhotoStrip, PlaceOnPrint, PlaceRow, Section, Table, TaskRow, TopBar, Txt, type TableRow } from '@/components';
import { getPlaceImages } from '@/data/placeImages';
import {
  getNearbyPlaces, getPlaceById, getTasksForPlace, useBack, useCity, useCityMoment, useContent, useFrame, useGo, useMetersTo, useOwnCity, usePhase,
  useProgress, useStatusBar,
} from '@/hooks';
import { gutter, makeStyles } from '@/theme';
import type { Place, PlaceSource } from '@/types';
import { formatDistance } from '@/utils/distance';
import { hapticLight, hapticSuccess } from '@/utils/haptics';
import { isShut, openingOf } from '@/utils/host';
import { callTourismOffice, mapsUrl, shareContent } from '@/utils/links';
import { getDisplayCoordinate } from '@/utils/map';
import { formatCityTime } from '@/utils/sun';
import { commas, localClock } from '@/utils/text';
import { notesBeyondSummary } from '@/utils/visitNotes';

const GOLDEN_MS = 90 * 60_000;

export default function PlaceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const changingCity = useOwnCity('places', id);
  if (changingCity) return null;
  const place = id ? getPlaceById(id) : undefined;
  return place ? <PlacePage key={place.id} place={place} /> : <Missing />;
}

function Missing() {
  const { t } = useTranslation();
  const back = useBack();
  const s = useStyles();
  useStatusBar('ground');
  return (
    <View style={s.missing}>
      <Txt v="title" heading>{t('place.notFound')}</Txt>
      <Button label={t('common.back')} onPress={back} />
    </View>
  );
}

/** Kapıdaki kişinin sırasıyla: nedir, bilmem gereken ne, neye bakayım. Uzun tarih isteyene açılır; "gezdim" hep elinin altındadır. */
function PlacePage({ place }: { place: Place }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const frame = useFrame();
  const s = useStyles();
  const go = useGo();
  const phase = usePhase();
  const { cityId } = useCity();
  const { turkish, cityName, nameOf, shortOf, storyOf, viewOf, warningsOf } = useContent();
  const { light } = useCityMoment();
  const { seen, isSeen, toggleSeen } = useProgress();
  const pageRef = useRef<ScrollView>(null);
  const [fresh, setFresh] = useState(false);
  useStatusBar('ground');

  const images = getPlaceImages(place);
  const nearby = getNearbyPlaces(place.id);
  const missions = getTasksForPlace(place.id);
  const coord = getDisplayCoordinate(place);
  const { visit } = place;
  const name = nameOf(place);

  // İşaretleyince sayfa şehrin resmine kayar ve yer gözünün önünde boyanır.
  const visited = isSeen(place.id);
  const mark = () => {
    if (!toggleSeen(place.id)) return;
    (visited ? hapticLight : hapticSuccess)();
    setFresh(!visited);
  };

  // Girilemeyen yerin uyarısı en üstte durur; notlarda yinelenmez.
  const warnings = warningsOf(place);
  const notes = notesBeyondSummary([...place.safetyNotes.slice(warnings.length), ...place.tips], visit);
  const goldenToday =
    !visit.exteriorOnly && (visit.best?.includes('golden') || place.category === 'fotograf')
      ? t('place.goldenToday', {
          from: formatCityTime(light.sunset - GOLDEN_MS, i18n.language),
          to: formatCityTime(light.sunset, i18n.language),
        })
      : null;
  const story = storyOf(place);
  const reading = !!visit.storyOnly;
  const photoTips = goldenToday && place.photoTips.length ? [goldenToday, ...place.photoTips] : place.photoTips;

  const share = () => void shareContent(t('place.shareMessage', { name, city: cityName(cityId), url: coord && !reading ? mapsUrl(coord) : '' }).trim());

  return (
    <View style={s.screen}>
      <TopBar onShare={share} />
      <ScrollView ref={pageRef} showsVerticalScrollIndicator={false} contentContainerStyle={s.page}>
        <LeadPhoto images={images} width={frame.width} />
        <View style={s.intro}>
          <View>
            <Txt v="title" heading>{name}</Txt>
            {name === place.name ? null : <Txt v="ui" c="ink2">{place.name}</Txt>}
          </View>
          <Txt v="lead">{shortOf(place)}</Txt>
          {warnings.length ? (
            <View style={s.warning}>
              {warnings.map((w, i) => <Txt key={w} v={i ? 'read' : 'name'} c="ground">{w}</Txt>)}
            </View>
          ) : null}
          <Facts place={place} />
          {place.coordinatesVerified ? null : <Txt v="small" c="ink3">{t('common.approxLocation')}</Txt>}
        </View>

        {reading ? <Section title={t('place.story')}><Paragraphs texts={story} /></Section> : null}

        {missions.length ? (
          <Section title={t(missions.length > 1 ? 'tabs.missions' : 'missions.one')}>
            <View style={s.ruled}>{missions.map((task) => <TaskRow key={task.id} task={task} onDone={() => setFresh(!visited)} />)}</View>
          </Section>
        ) : null}

        {visited ? (
          <View
            style={s.visited}
            onLayout={fresh ? (e) => pageRef.current?.scrollTo({ y: e.nativeEvent.layout.y - frame.height * 0.28, animated: true }) : undefined}
          >
            <PlaceOnPrint cityId={cityId} placeId={place.id} phase={phase} seen={seen} fresh={fresh} width={frame.width} height={Math.round(frame.width * 0.48)} />
            <View style={s.painted} accessibilityLiveRegion="polite">
              <Txt v="uiStrong" style={s.grow}>{t(reading ? 'seen.paintedRead' : 'seen.painted')}</Txt>
              <Button label={t('seen.undo')} kind="link" onPress={mark} />
            </View>
          </View>
        ) : null}

        {turkish && place.activities.length ? <Section title={t('place.do')}><Notes items={place.activities} /></Section> : null}

        {images.length > 1 ? (
          <View style={s.strip}>
            <PhotoStrip images={images.slice(1)} from={1} total={images.length} height={Math.round(Math.min(280, frame.width * 0.6))} />
          </View>
        ) : null}

        {nearby.length ? (
          <Section title={t('place.nearby')}>
            <View style={s.ruled}>
              {nearby.map(({ place: p, meters }) => (
                <PlaceRow key={p.id} place={p} meta={t('map.away', { distance: formatDistance(meters, i18n.language) })} onPress={() => router.push(`/place/${p.id}`)} />
              ))}
            </View>
          </Section>
        ) : null}

        {reading ? null : turkish ? (
          <>
            {story.length ? <Fold title={t('place.story')}><Paragraphs texts={story} /></Fold> : null}
            {notes.length ? <Fold title={t('place.before')}><Notes items={notes} /></Fold> : null}
            {photoTips.length ? <Fold title={t('place.photo')}><Notes items={photoTips} /></Fold> : null}
          </>
        ) : (
          <Fold title={t('common.inTurkish')}>
            <Paragraphs texts={story} />
            <Notes items={[...place.activities, ...notes, ...place.photoTips]} />
          </Fold>
        )}
        {place.sources.length ? <Fold title={t('common.sources')}><Sources items={place.sources} /></Fold> : null}
      </ScrollView>

      <View style={[s.actions, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        {reading ? null : <Button label={viewOf(place) ?? t('map.go')} onPress={() => go(place)} style={s.wide} />}
        <Button label={visited ? `✓ ${t(reading ? 'seen.read' : 'seen.done')}` : t(reading ? 'seen.read' : 'seen.mark')} kind="quiet" onPress={mark} style={s.wide} />
      </View>
    </View>
  );
}

const Paragraphs = ({ texts }: { texts: string[] }) => texts.map((text) => <Txt key={text.slice(0, 24)} v="read">{text}</Txt>);

function Sources({ items }: { items: PlaceSource[] }) {
  const s = useStyles();
  return items.map(({ title, url }) => (
    <Pressable key={title} onPress={url ? () => void Linking.openURL(url) : undefined} disabled={!url} hitSlop={4} accessibilityRole={url ? 'link' : undefined}>
      <Txt v="small" c={url ? 'accent' : 'ink2'} style={url ? s.underlined : null}>{title}</Txt>
    </Pressable>
  ));
}

/** Kapıya varmadan bilinmesi gerekenler, tek cetvelde. */
function Facts({ place }: { place: Place }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { cityId } = useCity();
  const { cityName } = useContent();
  const { moment } = useCityMoment();
  const meters = useMetersTo()(place);
  const { visit } = place;
  const days = t('days', { returnObjects: true }) as string[];
  const clock = (v: string) => localClock(v, i18n.language);
  const list = (parts: (string | null)[]) => commas(parts, i18n.language);
  const opening = openingOf(place, moment);
  const rows: TableRow[] = [];
  const row = (label: string, value: string, alert = false, link?: TableRow['link']) => rows.push({ label: t(`label.${label}`), value, alert, link });

  if (opening && opening.kind !== 'exterior' && opening.kind !== 'story') {
    row('today', t(`opening.${opening.kind}`, { time: 'time' in opening ? clock(opening.time) : '' }), isShut(opening) || opening.kind === 'quietToday');
  }
  if (visit.hours) {
    const { open, close, lastEntry } = visit.hours;
    row('hours', t('place.hours', { open: clock(open), close: clock(close), last: clock(lastEntry ?? close) }));
  }
  if (visit.askFirst) row('hours', t('place.askFirst'), true, { label: t('place.askOffice'), onPress: callTourismOffice });
  if (visit.closedDays?.length) row('closed', list(visit.closedDays.map((d) => days[d])));
  if (visit.quietDays?.length) row('closed', list(visit.quietDays.map((d) => t('place.quietOn', { day: days[d] }))));
  if (visit.worship) row('worship', t(`place.${visit.worship}`));
  const dress = [visit.modestDress ? t('place.dress') : null, visit.headscarf ? t('place.headscarf') : null, visit.shoesOff ? t('place.shoes') : null].filter(Boolean);
  if (dress.length) row('dress', dress.join('. '));
  // İçine girilemeyen yerin süresi yazmaz.
  if (!visit.exteriorOnly) row('time', t('place.takes', { count: place.estimatedVisitMinutes }));
  rows.push({
    label: t(visit.storyOnly ? 'label.where' : 'label.way'),
    value: visit.storyOnly ? undefined : meters != null
      ? t('map.away', { distance: formatDistance(meters, i18n.language) })
      : visit.byCar ? t('map.drive', { city: cityName(cityId), distance: formatDistance(DRIVES[place.id], i18n.language) }) : undefined,
    link: { label: t('place.onMap'), onPress: () => router.dismissTo({ pathname: '/', params: { focus: place.id, ts: String(Date.now()) } }) },
  });
  if (visit.era) {
    const { year, century, basis } = visit.era;
    row('date', list([year ? String(year) : t('place.century', { count: century, ordinal: true }), basis === 'built' ? null : t(`place.era.${basis}`)]));
  }
  return <Table rows={rows} />;
}

const useStyles = makeStyles((c) => ({
  screen: { flex: 1, backgroundColor: c.ground },
  page: { paddingBottom: 26 },
  missing: { flex: 1, justifyContent: 'center', alignItems: 'flex-start', gap: 20, paddingHorizontal: gutter, backgroundColor: c.ground },
  grow: { flex: 1 },
  wide: { flex: 1, paddingHorizontal: 6 },
  intro: { paddingHorizontal: gutter, paddingTop: 16, paddingBottom: 30, gap: 10 },
  warning: { gap: 6, marginVertical: 6, paddingHorizontal: 16, paddingVertical: 14, backgroundColor: c.alert },
  ruled: { borderTopWidth: 1.5, borderTopColor: c.ink },
  visited: { paddingBottom: 32, gap: 12 },
  painted: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: gutter },
  strip: { paddingBottom: 32 },
  underlined: { textDecorationLine: 'underline' },
  actions: { flexDirection: 'row', gap: 10, paddingHorizontal: gutter, paddingTop: 12, backgroundColor: c.ground, borderTopWidth: 1.5, borderTopColor: c.ink },
}));
