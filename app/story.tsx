import { useRouter } from 'expo-router';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { PRINTS } from '@/art/print';
import { CITY_NAMES, type CityName } from '@/brand/cityNames';
import { Button, Cover, Section, TopBar, Txt } from '@/components';
import { getPlaceById, useCity, useContent, useFrame, usePhase, useStatusBar } from '@/hooks';
import { fonts, gutter, makeStyles, useTheme } from '@/theme';

interface Chapter {
  title: string;
  body: string;
  placeId?: string;
}

interface Layer extends Chapter {
  year: string;
}

/** Ebû Nüvâs'a atfedilen dize; nasîb (pay) ile Nasîbîn adının ses oyunu. */
const VERSE = 'يا ليت حظي من الدنيا نصيبين';

export default function StoryScreen() {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const frame = useFrame();
  const s = useStyles();
  const phase = usePhase();
  const { cityId } = useCity();
  const { cityName } = useContent();
  const scrollRef = useRef<ScrollView>(null);
  useStatusBar('ground');

  const say = (key: string) => t(`story.${cityId}.${key}`);
  const list = <T,>(key: string): T[] => {
    const raw = t(`story.${cityId}.${key}`, { returnObjects: true });
    return Array.isArray(raw) ? (raw as T[]) : [];
  };
  // Bugün üstte. En eski iz ayrı ve daha geniş anlatılır.
  const layers: Layer[] = [
    ...list<Layer>('timeline').slice(1).reverse(),
    { year: say('antiquityStat'), title: say('antiquityTitle'), body: say('antiquityBody') },
  ];

  return (
    <View style={s.screen}>
      <TopBar title={cityName(cityId)} />
      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 34 }}>
        <Cover
          cityId={cityId}
          phase={phase}
          width={frame.width}
          height={Math.round(frame.width * 0.62)}
          focus={PRINTS[cityId].width * (cityId === 'mardin' ? 0.5 : 0.36)}
        />
        <View style={s.intro}>
          <Txt v="display" heading>{say('cardTitle')}</Txt>
          <Txt v="lead">{say('intro')}</Txt>
        </View>

        <Section title={t('story.names')}>
          <View style={s.ruled}>{CITY_NAMES[cityId].map((name) => <NameRow key={name.language} name={name} />)}</View>
          {cityId === 'nusaybin' ? (
            <View style={s.verse}>
              <Txt v="title" c="accent">{VERSE}</Txt>
              {i18n.language.startsWith('ar') ? null : <Txt v="read">{t('story.verse')}</Txt>}
              <Txt v="small" c="ink3">{t('story.attributed')}</Txt>
            </View>
          ) : null}
        </Section>

        {list<Chapter>('blocks').map((chapter) => (
          <Section key={chapter.title} title={chapter.title}>
            <Txt v="read">{chapter.body}</Txt>
            <PlaceLink placeId={chapter.placeId} />
          </Section>
        ))}

        <View style={s.intro}>
          <Txt v="display" heading>{say('title')}</Txt>
          <Txt v="lead">{t('story.dig')}</Txt>
        </View>
        <View style={s.years}>
          {layers.map((layer) => (
            <View key={layer.year + layer.title} style={s.year}>
              <Txt v="title" c="accent" style={s.digits}>{layer.year}</Txt>
              <Txt v="name" heading>{layer.title}</Txt>
              <Txt v="read">{layer.body}</Txt>
              <PlaceLink placeId={layer.placeId} />
            </View>
          ))}
          <Button label={t('story.back')} kind="link" onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })} />
        </View>
      </ScrollView>
    </View>
  );
}

const NAME_SIZE = 30;

function NameRow({ name }: { name: CityName }) {
  const { t } = useTranslation();
  const { c } = useTheme();
  const s = useStyles();
  const { outline } = name;
  const k = NAME_SIZE / 100;
  return (
    <View style={s.name} accessible accessibilityLabel={`${t(`story.language.${name.language}`)}: ${name.text}`}>
      <Txt v="small" c="ink3" style={s.language}>{t(`story.language.${name.language}`)}</Txt>
      {outline ? (
        <Svg
          width={(outline.box[2] - outline.box[0]) * k}
          height={(outline.box[3] - outline.box[1]) * k}
          viewBox={`${outline.box[0]} ${outline.box[1]} ${outline.box[2] - outline.box[0]} ${outline.box[3] - outline.box[1]}`}
        >
          <Path d={outline.d} fill={c.ink} />
        </Svg>
      ) : (
        <Txt v="title" style={s.nameText}>{name.text}</Txt>
      )}
    </View>
  );
}

function PlaceLink({ placeId }: { placeId?: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const s = useStyles();
  const { nameOf } = useContent();
  const place = placeId ? getPlaceById(placeId) : undefined;
  if (!place) return null;
  return (
    <Pressable
      onPress={() => router.push(`/place/${place.id}`)}
      hitSlop={6}
      accessibilityRole="link"
      accessibilityLabel={t('story.openPlace', { place: nameOf(place) })}
      style={s.link}
    >
      <Txt v="uiStrong" c="accent" style={s.underlined}>{nameOf(place)}</Txt>
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  screen: { flex: 1, backgroundColor: c.ground },
  intro: { paddingHorizontal: gutter, paddingTop: 18, paddingBottom: 30, gap: 10 },
  ruled: { borderTopWidth: 1.5, borderTopColor: c.ink },
  name: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, borderBottomWidth: 1, borderBottomColor: c.line },
  language: { width: 104 },
  nameText: { fontFamily: fonts.strong, fontSize: NAME_SIZE - 2, lineHeight: 46 },
  verse: { paddingTop: 16, gap: 4 },
  years: { marginHorizontal: gutter },
  year: { gap: 3, paddingTop: 12, paddingBottom: 22, borderTopWidth: 1.5, borderTopColor: c.ink },
  digits: { fontVariant: ['lining-nums'] },
  link: { alignSelf: 'flex-start', paddingTop: 4 },
  underlined: { textDecorationLine: 'underline' },
}));
