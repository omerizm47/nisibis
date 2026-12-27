import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ROUTE_PATHS } from '@/art/paths';
import {
  Button, Header, HEADER, PartnerCredit, PictureMap, PinPicture, PlaceCard, RoadSign, Txt, WhereAmI, Words, type CardRole, type PictureMapHandle,
} from '@/components';
import { cityOf } from '@/data/cities';
import {
  getPlaceById, useCity, useCityMoment, useContent, useFrame, useHere, useMapLayout, useMetersTo, useOnboarding, useProgress, useStatusBar, useWalk,
} from '@/hooks';
import { setAppLanguage } from '@/i18n';
import { gutter, makeStyles, useTheme } from '@/theme';
import type { CityId, Place } from '@/types';
import { lookAt, type Size } from '@/utils/camera';
import { MAP_ATTRIBUTION, SUPPORTED_LANGUAGES, type AppLanguage } from '@/utils/constants';
import { hapticSelection } from '@/utils/haptics';
import { suggestPlace } from '@/utils/host';
import { frameSpots } from '@/utils/spots';
import { toWorld } from '@/utils/world';

const LANGUAGE_NAMES = { tr: 'Türkçe', en: 'English', ar: 'العربية' } as const;
const LANGUAGES = SUPPORTED_LANGUAGES.map((value) => ({ value, label: LANGUAGE_NAMES[value] }));

/** Kullanıcı bir yere bu kadar yakınsa oradadır, metre. */
const HERE = 80;
/** Şehirler arası yolda en çok bu kadar yaklaşılır; sokaklar orada çizili değildir. */
const ROAD = 0.07;

/** Uygulama haritayla açılır. İlk açılışta da soru haritanın üstünde sorulur: hangi şehir? */
export default function MapScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const frame = useFrame();
  const { fontScale } = useWindowDimensions();
  const s = useStyles();
  const { refresh } = useTheme();
  const { completed, markComplete } = useOnboarding();
  const { city, cityId, setCity } = useCity();
  const { cityName, titleOf } = useContent();
  const { moment } = useCityMoment();
  const metersTo = useMetersTo();
  const user = useHere();
  const { loaded, seen, isSeen, allSeen } = useProgress();
  const walk = useWalk();
  const params = useLocalSearchParams<{ focus?: string; ts?: string }>();
  useStatusBar('ground');

  const welcome = completed === false;
  const [tall, setTall] = useState(0);
  const size = useMemo<Size | null>(() => (tall ? { width: frame.width, height: tall, text: fontScale } : null), [frame.width, tall, fontScale]);
  const [card, setCard] = useState(186);
  const [foot, setFoot] = useState(insets.bottom + 84);
  const [pickedId, setPicked] = useState<string | null>(null);
  const [where, setWhere] = useState<CityId | null>(welcome ? null : cityId);
  const mapRef = useRef<PictureMapHandle>(null);
  /** İlk ekrandan şehre geçilen an. */
  const leftWelcome = useRef(0);

  const top = insets.top + HEADER;
  const greeting = insets.top + 170;
  // Levha ile konum düğmesi hiçbir yerin adını örtmesin.
  const inset = useMemo(() => ({ top, bottom: card + 70 }), [top, card]);
  const wide = useMemo(() => ({ top: welcome ? greeting : top, bottom: welcome ? foot + 16 : 70 }), [welcome, greeting, top, foot]);
  const layout = useMapLayout(size, inset, wide, isSeen, welcome);

  // Kartta hangi yer durur: dokunulan, yoksa yanında olunan, yoksa rotadaki sıradaki, yoksa öneri.
  const picked = pickedId ? getPlaceById(pickedId) ?? null : null;
  const here = useMemo(() => {
    const close = city.places
      .filter((p) => !p.visit.exteriorOnly && !isSeen(p.id))
      .map((p) => ({ p, meters: metersTo(p) ?? Infinity }))
      .sort((a, b) => a.meters - b.meters)[0];
    return close && close.meters <= HERE ? close.p : null;
  }, [city.places, isSeen, metersTo]);
  const suggestion = useMemo(() => suggestPlace(city.places, seen, moment, metersTo), [city.places, seen, moment, metersTo]);
  const shown: Place | null = picked ?? here ?? (walk.route ? walk.next : suggestion);
  const role: CardRole = picked ? 'picked' : here ? 'here' : walk.route ? 'next' : 'suggested';
  // Yörenin bütününe bakarken yalnızca dokunulan yerin kartı çıkar; öneri şehrin içindedir.
  const inTown = where !== null || !!walk.route;
  const showCard = !welcome && loaded && !!shown && (inTown || !!picked);

  const spots = useMemo(() => {
    if (!layout) return [];
    if (welcome) return layout.towns;
    if (!walk.route) return layout.spots;
    const steps = new Map(walk.stops.map((p, i) => [p.id, i + 1]));
    // Şehirden arabayla çıkılıyorsa, uzaktan bakınca duraklarının yerine şehrin kendisi görünür.
    const drive = walk.stops.some((p) => p.visit.byCar);
    return layout.spots.filter((q) => steps.has(q.id) || (drive && q.id === cityId)).map((q) => ({ ...q, step: steps.get(q.id) }));
  }, [layout, walk.route, walk.stops, welcome, cityId]);

  const goTown = useCallback(
    (id: CityId) => {
      setPicked(null);
      setCity(id);
      if (layout) mapRef.current?.fly(layout.home[id]);
    },
    [layout, setCity],
  );

  const onPick = (id: string) => {
    hapticSelection();
    if (id === 'mardin' || id === 'nusaybin') {
      if (welcome) {
        // Karşılandığı dil kalıcı olsun; kaydedilmezse sonraki açılışta eski kullanıcı sanılıp Türkçeye döner.
        void setAppLanguage(i18n.language as AppLanguage);
        markComplete();
        leftWelcome.current = Date.now();
      }
      goTown(id);
      return;
    }
    if (welcome) return;
    const owner = cityOf('places', id);
    if (owner && owner !== cityId) setCity(owner);
    setPicked(id);
    const spot = layout?.spots.find((q) => q.id === id);
    if (spot) mapRef.current?.reveal(spot);
  };

  const onWhere = (at: CityId | null) => {
    setWhere(at);
    // Rota yürünürken harita kaydırıldı diye şehir değişmez; yoksa rota elden giderdi.
    if (at && at !== cityId && !welcome && !walk.route) {
      setCity(at);
      setPicked(null);
    }
  };

  // İlk ekrandan çıkınca sekmeler gelir ve harita kısalır; şehir yeni boyda yeniden ortalanmazsa üstteki resim kesilir.
  useEffect(() => {
    if (layout && Date.now() - leftWelcome.current < 1500) mapRef.current?.fly(layout.home[cityId]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout?.home]);

  // Başka sayfadan "haritada göster" denince o yere gider. ts, aynı yer ikinci kez istenince de çalışsın diye.
  useEffect(() => {
    const spot = params.focus ? layout?.spots.find((q) => q.id === params.focus) : undefined;
    if (!spot) return;
    const timer = setTimeout(() => {
      setPicked(spot.id);
      // Şehir dışındaki yer, iki şehre göre nerede olduğu görülecek kadar uzaktan gösterilir.
      mapRef.current?.fly(lookAt(spot, spot.kind === 'road' ? layout!.region.z * 1.7 : spot.z0 * 2, inset));
    }, 80);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.focus, params.ts, !!layout]);

  // Rota başlarken ve biterken yürünen bütün durakları gösterir, arada sıradakini.
  const routeId = walk.route?.id;
  const nextId = walk.next?.id;
  const framed = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!layout || !size) return;
    setPicked(null);
    const key = routeId && `${routeId} ${params.ts ?? ''}`;
    const fresh = key !== framed.current;
    framed.current = key;
    if (!routeId) return;
    const stops = walk.stops.flatMap((p) => layout.spots.find((q) => q.id === p.id) ?? []);
    const i = stops.findIndex((q) => q.id === nextId);
    if (fresh || i < 0) {
      const onFoot = stops.filter((q) => q.kind === 'city');
      mapRef.current?.fly(frameSpots(onFoot.length ? onFoot : stops, size, inset, { most: onFoot.length ? layout.home[cityId].z * 2.2 : ROAD, far: layout.region.z }));
    } else if (i && stops[i].kind === 'road') {
      // Arabayla gidilecekse iki durak ve aradaki yol birlikte görünür.
      mapRef.current?.fly(frameSpots([stops[i - 1].kind === 'city' ? layout.towns.find((q) => q.city === cityId)! : stops[i - 1], stops[i]], size, inset, { margin: 24, most: ROAD, far: layout.region.z }));
    } else mapRef.current?.reveal(stops[i]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeId, nextId, params.ts, !!layout]);

  useEffect(() => refresh(), [refresh, params.ts]);

  const stopsDone = walk.stops.filter((p) => isSeen(p.id)).length;
  const leave = () => {
    walk.endWalk();
    goTown(cityId);
  };

  return (
    <View style={s.screen} onLayout={(e) => setTall(Math.round(e.nativeEvent.layout.height))}>
      {layout && size ? (
        <PictureMap
          ref={mapRef}
          spots={spots}
          towns={layout.towns}
          selected={showCard ? shown?.id ?? null : null}
          start={welcome ? layout.region : layout.home[cityId]}
          far={layout.region.z}
          size={size}
          inset={inTown || picked ? inset : wide}
          user={user ? toWorld(user) : null}
          path={routeId ? ROUTE_PATHS[routeId] : undefined}
          onPick={onPick}
          onClear={() => setPicked(null)}
          onWhere={onWhere}
        />
      ) : null}

      <View style={s.top}>
        {welcome ? (
          <View style={[s.bar, s.greeting, { height: greeting, paddingTop: insets.top + 4 }]}>
            <Words options={LANGUAGES} value={i18n.language.split('-')[0] as AppLanguage} onChange={(l) => void setAppLanguage(l)} />
            <View>
              <Txt v="small" c="ink2" maxFontSizeMultiplier={1.1}>{t('welcome.about')}</Txt>
              <Txt v="title" heading maxFontSizeMultiplier={1.15} style={s.question}>{t('welcome.title')}</Txt>
              <Txt v="ui" c="ink2" maxFontSizeMultiplier={1.15}>{t('welcome.hint')}</Txt>
            </View>
          </View>
        ) : walk.route ? (
          <View style={[s.bar, s.walk, { height: top, paddingTop: insets.top }]}>
            <Pressable onPress={() => router.push(`/route/${routeId}`)} accessibilityRole="button" style={s.about}>
              <Txt v="uiStrong" numberOfLines={1} maxFontSizeMultiplier={1.1} style={s.routeName}>{titleOf(walk.route)}</Txt>
              <Txt v="small" c="ink2" numberOfLines={1} maxFontSizeMultiplier={1.1} style={s.routeState}>
                {stopsDone ? t('routes.progress', { done: stopsDone, total: walk.stops.length }) : t('routes.stops', { count: walk.stops.length })}
              </Txt>
            </Pressable>
            {walk.next ? <Button label={t('routes.leave')} kind="link" onPress={leave} style={s.end} /> : null}
          </View>
        ) : (
          <Header onTravel={goTown} />
        )}
      </View>

      {welcome || !layout ? null : (
        <Animated.View entering={FadeIn.delay(500).duration(300)} style={[s.tools, { bottom: (showCard ? card : 0) + 20 }]}>
          {walk.route ? <View /> : where || picked ? (
            <RoadSign
              label={t('map.outside')}
              onPress={() => {
                setPicked(null);
                mapRef.current?.fly(layout.region);
              }}
            />
          ) : (
            <RoadSign label={t('map.backTo', { city: cityName(cityId) })} onPress={() => goTown(cityId)} />
          )}
          <WhereAmI onFound={(at) => mapRef.current?.fly(lookAt(toWorld(at), Math.max(layout.home[cityId].z * 1.8, 0.3), inset))} />
        </Animated.View>
      )}
      <Txt v="tiny" c="ink3" maxFontSizeMultiplier={1} style={[s.credit, { bottom: showCard ? card - 1 : welcome ? foot - 1 : 0 }]}>{MAP_ATTRIBUTION}</Txt>

      {welcome ? (
        <View style={[s.foot, { paddingBottom: insets.bottom + 14 }]} onLayout={(e) => setFoot(Math.round(e.nativeEvent.layout.height))}>
          <PartnerCredit at="foot" />
        </View>
      ) : null}

      {showCard && shown ? (
        <PlaceCard
          place={shown}
          role={role}
          step={walk.stops.findIndex((p) => p.id === shown.id) + 1}
          walking={!!walk.route}
          onLayout={(e) => setCard(Math.round(e.nativeEvent.layout.height))}
        />
      ) : null}
      {!welcome && loaded && inTown && !shown && (allSeen || walk.route) ? (
        <View style={s.done} onLayout={(e) => setCard(Math.round(e.nativeEvent.layout.height))}>
          {walk.route ? (
            <View style={s.finished}>
              {walk.stops.map((p) => <PinPicture key={p.id} id={p.id} height={50} maxWidth={(frame.width - gutter * 2) / walk.stops.length - 6} />)}
            </View>
          ) : null}
          <Txt v="heading" heading>{walk.route ? t('routes.done') : t('map.allSeen', { city: cityName(cityId) })}</Txt>
          <Button label={walk.route ? t('routes.leave') : t('map.outside')} onPress={() => (walk.route ? leave() : mapRef.current?.fly(layout!.region))} />
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  screen: { flex: 1, backgroundColor: c.ground, overflow: 'hidden' },
  top: { position: 'absolute', top: 0, left: 0, right: 0 },
  bar: { paddingHorizontal: gutter, backgroundColor: c.ground, borderBottomWidth: 1.5, borderBottomColor: c.ink },
  greeting: { justifyContent: 'space-between', paddingBottom: 15 },
  question: { marginTop: 5, marginBottom: 1 },
  walk: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  about: { flex: 1 },
  routeName: { lineHeight: 24 },
  routeState: { lineHeight: 20 },
  end: { alignSelf: 'center' },
  tools: { position: 'absolute', left: gutter, right: gutter, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: 10, pointerEvents: 'box-none' },
  credit: { position: 'absolute', right: 0, paddingHorizontal: 5, paddingVertical: 1, fontSize: 10.5, lineHeight: 14, backgroundColor: c.ground, pointerEvents: 'none' },
  foot: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: gutter, paddingTop: 14, backgroundColor: c.ground, borderTopWidth: 1.5, borderTopColor: c.ink },
  finished: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  done: { position: 'absolute', left: 0, right: 0, bottom: 0, gap: 12, paddingHorizontal: gutter, paddingVertical: 18, backgroundColor: c.ground, borderTopWidth: 1.5, borderTopColor: c.ink },
}));
