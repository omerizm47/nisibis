import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View, type LayoutChangeEvent } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';

import { DRIVES } from '@/art/paths';
import { getPlaceImageSource } from '@/data/placeImages';
import { useCity, useCityMoment, useContent, useGo, useMetersTo, useProgress } from '@/hooks';
import { gutter, makeStyles } from '@/theme';
import type { Place } from '@/types';
import { formatDistance } from '@/utils/distance';
import { hapticSuccess } from '@/utils/haptics';
import { isWarning, openingOf, reasonFor } from '@/utils/host';
import { localClock, phrase } from '@/utils/text';
import { Button } from './Button';
import { Photo } from './Photo';
import { Txt } from './Txt';

export type CardRole = 'suggested' | 'here' | 'next' | 'picked';

interface PlaceCardProps {
  place: Place;
  role: CardRole;
  /** Yürünen rotadaki sırası; rotada değilse 0. */
  step: number;
  walking: boolean;
  onLayout: (e: LayoutChangeEvent) => void;
}

/** Haritanın altındaki kart: seçili yer nedir, neden şimdi, nasıl gidilir. Hep aynı yerde durur. */
export function PlaceCard({ place, role, step, walking, onLayout }: PlaceCardProps) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const s = useStyles();
  const go = useGo();
  const { cityId } = useCity();
  const { cityName, nameOf, viewOf, whatOf } = useContent();
  const { seen: visited, isSeen, toggleSeen } = useProgress();
  const { moment } = useCityMoment();
  const meters = useMetersTo()(place);
  const seen = isSeen(place.id);
  const name = nameOf(place);

  const opening = openingOf(place, moment);
  const warn = isWarning(opening);
  const idea = role === 'suggested' && !warn;
  const reason = idea ? reasonFor(place, moment, meters) : null;
  // Kart tek cümle söyler: önerinin sebebi varsa o, yoksa yerin kendisi.
  const line = reason
    ? t(`reason.${reason.key}`, {
        count: 'minutes' in reason ? reason.minutes : 0,
        distance: 'meters' in reason ? formatDistance(reason.meters, i18n.language) : '',
      })
    : phrase(
        [
          step ? t('map.stop', { count: step }) : null,
          warn ? t(`opening.${opening?.kind}`) : null,
          role === 'here' ? t('map.here') : idea ? t(visited.length ? 'map.nextIdea' : 'map.firstIdea') : null,
          warn || role === 'here' || idea ? null : whatOf(place),
          warn || role === 'here' ? null : meters != null
            ? t('map.away', { distance: formatDistance(meters, i18n.language) })
            : place.visit.byCar ? t('map.drive', { city: cityName(cityId), distance: formatDistance(DRIVES[place.id], i18n.language) }) : null,
          warn ? null : opening ? t(`opening.${opening.kind}`, { time: 'time' in opening ? localClock(opening.time, i18n.language) : '' }) : place.visit.askFirst ? t('map.askFirst') : t('map.visit', { count: place.estimatedVisitMinutes }),
        ],
        i18n.language,
      );

  const open = () => router.push(`/place/${place.id}`);
  const mark = () => {
    if (toggleSeen(place.id)) hapticSuccess();
  };
  // Yerine varan için asıl iş "gezdim" demektir, yol tarifi gerekmez. Rotada ikisi yan yanadır.
  const arrived = role === 'here' && !seen;
  const marking = walking && !seen && !arrived;
  const done = t(role === 'next' || (arrived && walking) ? 'seen.markNext' : 'seen.mark');

  return (
    <Animated.View entering={FadeInDown.duration(260)} exiting={FadeOut.duration(120)} onLayout={onLayout} style={s.card} accessibilityLiveRegion="polite">
      <Animated.View key={place.id} entering={FadeIn.duration(220)} style={s.inner}>
        <Pressable onPress={open} accessibilityRole="button" accessibilityLabel={`${name}. ${line}. ${t('map.details')}`} style={({ pressed }) => [s.about, pressed && s.pressed]}>
          <Photo source={getPlaceImageSource(place)} style={s.photo} />
          <View style={s.words}>
            <Txt v="heading" numberOfLines={3} maxFontSizeMultiplier={1.3} style={s.name}>{name}</Txt>
            <Txt v="small" c={warn ? 'alert' : 'ink2'} numberOfLines={4} maxFontSizeMultiplier={1.3}>{line}</Txt>
            {marking ? <Txt v="smallStrong" c="accent" maxFontSizeMultiplier={1.3} style={s.link}>{t('map.details')}</Txt> : null}
          </View>
        </Pressable>
        {place.visit.storyOnly ? <Button label={t('map.read')} onPress={open} /> : (
        <View style={s.actions}>
          {arrived ? <Button label={done} onPress={mark} style={s.wide} /> : <Button label={viewOf(place) ?? t('map.go')} onPress={() => go(place)} style={s.wide} />}
          {marking ? <Button label={done} kind="quiet" onPress={mark} style={s.wide} /> : <Button label={t('map.details')} kind="quiet" onPress={open} style={s.wide} />}
        </View>
        )}
      </Animated.View>
    </Animated.View>
  );
}

const useStyles = makeStyles((c) => ({
  card: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: c.ground, borderTopWidth: 1.5, borderTopColor: c.ink },
  inner: { paddingHorizontal: gutter, paddingTop: 13, paddingBottom: 13, gap: 12 },
  about: { flexDirection: 'row', gap: 14 },
  pressed: { opacity: 0.6 },
  photo: { width: 108, height: 88 },
  words: { flex: 1, gap: 2 },
  name: { marginTop: -2, fontSize: 20.5, lineHeight: 24 },
  link: { textDecorationLine: 'underline' },
  actions: { flexDirection: 'row', gap: 10 },
  wide: { flex: 1, paddingHorizontal: 6 },
}));
