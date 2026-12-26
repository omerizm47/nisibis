import { forwardRef, memo, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Platform, Pressable, StyleSheet, View, type ImageRequireSource } from 'react-native';
import { Gesture, GestureDetector, PointerType } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation, Easing, runOnJS, useAnimatedReaction, useAnimatedStyle, useReducedMotion, useSharedValue, withDecay, withTiming, type SharedValue,
} from 'react-native-reanimated';

import type { RoutePath } from '@/art/paths';
import { PINS } from '@/art/pins';
import { MAP_SHEETS, type MapSheet } from '@/art/sheets';
import { useContent, type PrintedLanguage } from '@/hooks/useContent';
import { useScreenReader } from '@/hooks/useScreenReader';
import { fonts, useTheme } from '@/theme';
import type { CityId } from '@/types';
import { westToEast, westToEastStyle } from '@/utils/a11y';
import { only3x } from '@/utils/asset';
import { clamp, flightAt, flightMs, lookAt, ramp, within, zoomAround, type Box, type Camera, type Inset, type Size } from '@/utils/camera';
import { boxOf, fitTo, hit, poseOf, THREAD, type Spot } from '@/utils/spots';
import { toWorld, type WorldPoint } from '@/utils/world';
import { Txt } from './Txt';

/**
 * En çok ne kadar yaklaşılır; 1 metre kaç nokta. Sokakları çizili yerde bir evin eni parmak kadar
 * olur, çevresi çizili yerde köyler seçilir, gerisinde yalnızca yollar vardır.
 */
const MOST = { detail: 1.2, wide: 0.075, region: 0.02 } as const;

type Fade = readonly [number, number];
/** Paftaların belirdiği yakınlıklar. Uzaktan bakınca ayrıntı toz gibi görünür, o yüzden saklanır. */
const SHEET_FADE: Record<MapSheet['kind'] | 'sharp' | 'names', Fade | null> = { region: null, wide: [0.012, 0.03], detail: [0.03, 0.06], sharp: [0.3, 0.42], names: [0.5, 0.6] };
/** Rotanın izi dört boyda basılıdır; yakınlaştıkça biri ötekine yerini bırakır. */
const PATH_FADE: Record<'far' | 'mid' | 'town' | 'near', [Fade | null, Fade | null]> = {
  far: [null, [0.014, 0.028]],
  mid: [[0.014, 0.028], [0.07, 0.13]],
  town: [[0.07, 0.13], [0.45, 0.7]],
  near: [[0.45, 0.7], null],
};

/** Kameraya bu kadar yakın paftalar bellekte durur, metre. */
const AROUND = { wide: 7000, detail: 4500 } as const;
/** Sınırın güneyi; ne olduğu yazmazsa kesik çizgi anlaşılmaz. */
const SYRIA = toWorld({ latitude: 36.88, longitude: 40.93 });
/** Şehrin içindeyken yörenin paftası bütünüyle örtülüdür, çizilmez. */
const REGION_OUT: Fade = [0.2, 0.28];
/**
 * Resimlerin katmanı en yakından bakınca bile bütün yöreyi içine alır; nokta olarak yarı boyu. Ekran
 * okuyucu, kutusunun dışına taşan bir resmin yerini bulamaz.
 */
const REACH = 60_000;

interface Land extends Box {
  most: number;
  /** Dışındaki yerde en çok bu kadar yaklaşılır; daha yakından bakarken sınırından çıkılmaz. */
  outside: number;
}

/** Çizimin ayrıntısı eşit olan yerler, inceden kabaya. Bir şehir yan yana paftalardan oluşur, sınırı hepsini içine alır. */
const LANDS: Land[] = [
  ...Object.values(
    MAP_SHEETS.filter((s) => s.kind === 'detail' && !s.id.includes('-old')).reduce<Record<string, Land>>((all, { id, x, y, w, h }) => {
      const key = id.replace(/-\d$/, '');
      const b = all[key] ?? { x, y, w, h };
      const [left, top] = [Math.min(b.x, x), Math.min(b.y, y)];
      return { ...all, [key]: { x: left, y: top, w: Math.max(b.x + b.w, x + w) - left, h: Math.max(b.y + b.h, y + h) - top, most: MOST.detail, outside: MOST.wide } };
    }, {}),
  ),
  // Kenarına kadar gidilmez: ekranın yarısı kaba çizimde kalırdı.
  ...MAP_SHEETS.filter((s) => s.kind === 'wide').map(({ x, y, w, h }) => ({ x: x + 1900, y: y + 1900, w: w - 3800, h: h - 3800, most: MOST.wide, outside: MOST.region })),
  ...MAP_SHEETS.filter((s) => s.kind === 'region').map(({ x, y, w, h }) => ({ x, y, w, h, most: MOST.region, outside: 0 })),
];

const landAt = (p: WorldPoint): Land => {
  'worklet';
  return LANDS.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) ?? LANDS[LANDS.length - 1];
};
/** Bu yakınlıkta dolaşılabilen sınır. */
const roomAt = (p: WorldPoint, z: number): Land => {
  'worklet';
  const land = landAt(p);
  return z > land.outside ? land : LANDS[LANDS.length - 1];
};

export interface PictureMapHandle {
  /** Kamerayı götürür. `ms` 0 ise birden. */
  fly: (to: Camera, ms?: number) => void;
  /** Nokta zaten rahatça görünüyorsa kıpırdamaz; harita kullanıcının altından kaymasın. */
  reveal: (spot: Spot, z?: number) => void;
}

export interface MapSpot extends Spot {
  city: CityId;
  /** Ekran okuyucuya söylenen adı. */
  label: string;
  seen?: boolean;
  /** Rotadaki sırası. */
  step?: number;
}

interface PictureMapProps {
  spots: MapSpot[];
  /** Şehirlerin kendisi: rota yürünürken resimleri görünmez ama kameranın nerede olduğu bunlardan bilinir. */
  towns: MapSpot[];
  selected: string | null;
  start: Camera;
  /** Yörenin bütünü görünürkenki yakınlık. */
  far: number;
  size: Size;
  inset: Inset;
  user?: WorldPoint | null;
  /** Yürünen rotanın sokaklardaki izi. */
  path?: RoutePath;
  onPick: (id: string) => void;
  /** Boş bir yere dokunuldu. */
  onClear: () => void;
  /** Kamera hangi şehrin üstünde; ikisini birden görüyorsa null. */
  onWhere: (city: CityId | null) => void;
}

/**
 * Uygulamanın kendi haritası: basılmış paftalar ve üstünde duran yapılar. Parmakla kaydırılır,
 * iki parmakla ya da çift dokunuşla yaklaşılır. Telefonda ve tarayıcıda aynı koddur.
 *
 * Kaydırırken yalnızca iki katman kımıldar: paftalar ve resimler. Resimlerin tek tek yeri
 * yalnızca yakınlık değişince hesaplanır; eski telefonlarda da akıcı kalması buna bağlıdır.
 */
export const PictureMap = forwardRef<PictureMapHandle, PictureMapProps>(function PictureMap(
  { spots, towns, selected, start, far, size, inset, user, path, onPick, onClear, onWhere },
  ref,
) {
  const { t } = useTranslation();
  const { mode } = useTheme();
  const night = mode === 'night';
  const { lang } = useContent();
  const reading = useScreenReader();
  const still = useReducedMotion();
  const fit = fitTo(size);
  const x = useSharedValue(start.x);
  const y = useSharedValue(start.y);
  const z = useSharedValue(start.z);

  const from = useSharedValue<Camera>(start);
  const to = useSharedValue<Camera>(start);
  const progress = useSharedValue(1);
  /** Parmağın son kıpırdadığı an. */
  const moved = useSharedValue(0);
  /** Paftaları bellekte duran yerler: kameranın altı, uçarken bir de varacağı yer. */
  const [near, setNear] = useState<WorldPoint[]>([start]);
  const [close, setClose] = useState(false);

  const nearestTown = (p: WorldPoint) => {
    'worklet';
    return towns.reduce<MapSpot | null>((a, s) => (!a || Math.hypot(s.x - p.x, s.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? s : a), null);
  };
  const [town, setTown] = useState<CityId | null>(() => nearestTown(start)?.city ?? null);

  const stop = () => {
    'worklet';
    cancelAnimation(progress);
    cancelAnimation(x);
    cancelAnimation(y);
    cancelAnimation(z);
  };

  /** Kameranın dolaşabildiği kutu: ekranın çoğu çizimin içinde kalır. Kamera zaten dışarıdaysa yerinden sıçramaz. */
  const boundsOf = (land: Land, zoom: number): Box => {
    'worklet';
    const [mx, my] = [Math.min(land.w / 2, (size.width * 0.35) / zoom), Math.min(land.h / 2, (size.height * 0.35) / zoom)];
    const [left, top] = [Math.min(land.x + mx, x.value), Math.min(land.y + my, y.value)];
    return { x: left, y: top, w: Math.max(land.x + land.w - mx, x.value) - left, h: Math.max(land.y + land.h - my, y.value) - top };
  };
  /** Kamerayı sınırların içinde tutar: çizimin ayrıntısı neye yetiyorsa o kadar yaklaşılır. */
  const settle = (next: Camera): Camera => {
    'worklet';
    const [now, then] = [landAt({ x: x.value, y: y.value }), landAt(next)];
    const land = next.z > then.most * 1.05 && now.most > then.most ? now : then;
    const zoom = clamp(next.z, far * 0.86, land.most);
    const p = within(next, boundsOf(zoom > land.outside ? land : LANDS[LANDS.length - 1], zoom));
    return { x: p.x, y: p.y, z: zoom };
  };
  const put = (next: Camera) => {
    'worklet';
    const s = settle(next);
    x.value = s.x;
    y.value = s.y;
    z.value = s.z;
  };

  useAnimatedReaction(
    () => progress.value,
    (t, before) => {
      if (t === before || before === null) return;
      const next = flightAt(from.value, to.value, size.width, t);
      x.value = next.x;
      y.value = next.y;
      z.value = next.z;
    },
  );

  const fly = (wish: Camera, ms?: number) => {
    const target = { ...wish, z: Math.min(wish.z, landAt(wish).most) };
    stop();
    setNear([{ x: x.value, y: y.value }, target]);
    from.value = { x: x.value, y: y.value, z: z.value };
    to.value = target;
    const time = still ? 0 : ms ?? flightMs(from.value, target, size.width);
    if (!time) {
      progress.value = 1;
      x.value = target.x;
      y.value = target.y;
      z.value = target.z;
      return;
    }
    progress.value = 0;
    progress.value = withTiming(1, { duration: time, easing: Easing.inOut(Easing.cubic) });
  };

  useImperativeHandle(ref, () => ({
    fly,
    reveal: (spot, zoom) => {
      const [l, t, r, b] = boxOf(spot, poseOf(spot, z.value, far, fit));
      const px = size.width / 2 + (spot.x - x.value) * z.value;
      const py = size.height / 2 + (spot.y - y.value) * z.value;
      const easy = px + l > 4 && px + r < size.width - 4 && py + t > inset.top + 4 && py + b < size.height - inset.bottom - 4;
      if (easy && (!zoom || z.value > zoom * 0.8)) return;
      fly(lookAt(spot, Math.max(zoom ?? 0, z.value), inset));
    },
  }));

  // Kamera durunca yalnızca yakındaki paftalar bellekte kalır.
  useAnimatedReaction(
    () => (progress.value === 1 ? `${Math.round(x.value / 4000)},${Math.round(y.value / 4000)}` : null),
    (now, before) => {
      if (now && now !== before) runOnJS(setNear)([{ x: x.value, y: y.value }]);
    },
  );
  useAnimatedReaction(
    () => z.value > 0.42,
    (now, before) => {
      if (now !== before) runOnJS(setClose)(now);
    },
  );
  useAnimatedReaction(
    () => {
      const at = nearestTown({ x: x.value, y: y.value });
      return at ? `${at.city},${z.value > at.z0 * 0.36 ? 1 : 0}` : '';
    },
    (now, before) => {
      if (now === before) return;
      const [city, inside] = now.split(',');
      if (!before || city !== before.split(',')[0]) runOnJS(setTown)(city as CityId);
      runOnJS(onWhere)(inside === '1' ? (city as CityId) : null);
    },
  );

  // Boş yere dokunmak seçimi bırakır; ikinci dokunuş gelirse yaklaşmak isteniyordur.
  const clearing = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(clearing.current), []);
  const pick = (id: string | null) => {
    clearTimeout(clearing.current);
    if (id) onPick(id);
    else clearing.current = setTimeout(onClear, 280);
  };
  const keep = () => clearTimeout(clearing.current);

  const drag = Gesture.Pan()
    .averageTouches(true)
    .minDistance(5)
    .onBegin(() => stop())
    .onChange((e) => {
      moved.value = Date.now();
      put({ x: x.value - e.changeX / z.value, y: y.value - e.changeY / z.value, z: z.value });
    })
    .onEnd((e) => {
      // Durup bekledikten sonra bırakılan harita kaymaz.
      if (Date.now() - moved.value > 70) return;
      const room = boundsOf(roomAt({ x: x.value, y: y.value }, z.value), z.value);
      x.value = withDecay({ velocity: -e.velocityX / z.value, deceleration: 0.9955, clamp: [room.x, room.x + room.w] });
      y.value = withDecay({ velocity: -e.velocityY / z.value, deceleration: 0.9955, clamp: [room.y, room.y + room.h] });
    });

  const pinch = Gesture.Pinch()
    .onStart(() => stop())
    .onChange((e) => put(zoomAround({ x: x.value, y: y.value, z: z.value }, size, e.focalX, e.focalY, z.value * e.scaleChange)));

  const closer = (px: number, py: number) => {
    'worklet';
    const now = { x: x.value, y: y.value, z: z.value };
    const next = settle(zoomAround(now, size, px, py, now.z * 2.2));
    from.value = now;
    to.value = next;
    progress.value = 0;
    progress.value = withTiming(1, { duration: still ? 1 : 320, easing: Easing.out(Easing.cubic) });
  };

  const tap = Gesture.Tap()
    .maxDistance(10)
    .maxDuration(320)
    .onEnd((e, ok) => {
      // Klavyeyle basılan resim kendi düğmesinden seçilir; harita bunu boş yere dokunuş sanmasın.
      if (ok && e.pointerType !== PointerType.KEY) runOnJS(pick)(hit(spots, { x: x.value, y: y.value, z: z.value }, size, far, e.x, e.y));
    });
  const twice = Gesture.Tap()
    .numberOfTaps(2)
    .maxDelay(260)
    .onEnd((e, ok) => {
      if (!ok || e.pointerType === PointerType.KEY || hit(spots, { x: x.value, y: y.value, z: z.value }, size, far, e.x, e.y)) return;
      runOnJS(keep)();
      closer(e.x, e.y);
    });

  // Bilgisayarda tekerlek ve iki parmakla kaydırma yakınlaştırır.
  const box = useRef<View>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = (box.current as unknown as HTMLElement | null)?.parentElement;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      stop();
      const r = node!.getBoundingClientRect();
      const step = clamp(e.deltaY * (e.deltaMode ? 18 : 1), -120, 120);
      put(zoomAround({ x: x.value, y: y.value, z: z.value }, size, e.clientX - r.left, e.clientY - r.top, z.value * Math.exp(-step * (e.ctrlKey ? 0.012 : 0.0026))));
    };
    node?.addEventListener('wheel', onWheel, { passive: false });
    return () => node?.removeEventListener('wheel', onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);

  const land = useAnimatedStyle(() => ({
    transform: [{ translateX: size.width / 2 - x.value * z.value }, { translateY: size.height / 2 - y.value * z.value }, { scale: z.value }],
  }));
  const pictures = useAnimatedStyle(() => ({
    transform: [{ translateX: size.width / 2 - x.value * z.value }, { translateY: size.height / 2 - y.value * z.value }],
  }));

  const sheets = useMemo(
    () => MAP_SHEETS.filter(({ kind, x: left, y: top, w, h }) => {
      if (kind === 'region') return true;
      const reach = AROUND[kind];
      return near.some((p) => p.x > left - reach && p.x < left + w + reach && p.y > top - reach && p.y < top + h + reach);
    }),
    [near],
  );
  // Öteki şehrin içindeki yapılar buradan görünmez, bellekte de durmazlar.
  const standing = useMemo(() => spots.filter((s) => s.kind !== 'city' || s.city === town).sort((a, b) => a.y - b.y), [spots, town]);

  return (
    <GestureDetector gesture={Gesture.Simultaneous(drag, pinch, tap, twice)}>
      <View collapsable={false} {...westToEast} style={[styles.box, westToEastStyle, { backgroundColor: night ? '#271812' : '#EFE4CE' }]}>
        <View ref={box} style={StyleSheet.absoluteFill} />
        <Animated.View style={[styles.layer, land]}>
          {sheets.map((s) => <Sheet key={s.id} sheet={s} source={night ? s.night : s.day} fade={s.id.includes('-old') ? SHEET_FADE.sharp : SHEET_FADE[s.kind]} out={s.kind === 'region' ? REGION_OUT : null} z={z} />)}
          {(['far', 'mid', 'town', 'near'] as const).map((k) => {
            const s = path?.[k];
            // Yürünen rotanın uzaktan görünen boyu yoktur, şehir boyu her uzaklıkta kalır.
            return s ? <Sheet key={k} sheet={s} source={s.source} fade={k === 'town' && !path.mid ? null : PATH_FADE[k][0]} out={PATH_FADE[k][1]} z={z} /> : null;
          })}
          {close ? sheets.map((s) => (s.names ? <Sheet key={`${s.id}-names`} sheet={s} source={night ? s.names.night : s.names.day} fade={SHEET_FADE.names} z={z} /> : null)) : null}
        </Animated.View>
        {/* Dokunuşları harita karşılar; ekran okuyucuyla gezen parmağı ise resimlerin kendisi. */}
        <Animated.View style={[styles.pictures, { pointerEvents: reading ? 'box-none' : 'none' }, pictures]}>
          <Country at={SYRIA} z={z}>{t('map.syria')}</Country>
          {standing.map((s) => (s.kind === 'city' && (s.pin.shift || s.pin.near) ? <Thread key={s.id} spot={s} z={z} fit={fit} far={far} color={night ? '#F6E7C9' : '#2B1A10'} paper={night ? '#271812' : '#F8F0DE'} /> : null))}
          {standing.map((s, i) => (
            <Standing key={s.id} spot={s} order={i} z={z} fit={fit} far={far} on={s.id === selected} night={night} lang={lang} onPress={onPick} />
          ))}
          {user ? <Here at={user} z={z} /> : null}
        </Animated.View>
      </View>
    </GestureDetector>
  );
});

interface SheetProps {
  sheet: Box & { px: [number, number] };
  source: ImageRequireSource;
  /** Belirdiği yakınlık; yoksa hep görünür. */
  fade: Fade | null;
  /** Kaybolduğu yakınlık. */
  out?: Fade | null;
  z: SharedValue<number>;
}

/** Düzleme serili bir görsel. */
const Sheet = memo(function Sheet({ sheet, source, fade, out = null, z }: SheetProps) {
  const [w, h] = [sheet.px[0] / 3, sheet.px[1] / 3];
  const shown = useAnimatedStyle(() => ({ opacity: (fade ? ramp(z.value, fade[0], fade[1]) : 1) * (out ? 1 - ramp(z.value, out[0], out[1]) : 1) }));
  return (
    <Animated.Image
      source={only3x(source)}
      fadeDuration={0}
      resizeMethod="scale"
      style={[styles.sheet, { width: w + 0.4, height: h + 0.4, transform: [{ translateX: sheet.x }, { translateY: sheet.y }, { scale: sheet.w / w }] }, shown]}
    />
  );
});

interface StandingProps {
  spot: MapSpot;
  order: number;
  z: SharedValue<number>;
  fit: number;
  far: number;
  on: boolean;
  night: boolean;
  lang: PrintedLanguage;
  onPress: (id: string) => void;
}

/** Haritada duran bir yapı: resmi ve altında adı. Seçilince adının altına kalın bir çizgi gelir. */
const Standing = memo(function Standing({ spot, order, z, fit, far, on, night, lang, onPress }: StandingProps) {
  const art = PINS[spot.id];
  const name = art.names[lang];
  const pose = useAnimatedStyle(() => {
    const p = poseOf(spot, z.value, far, fit);
    return {
      opacity: p.opacity,
      transform: [
        { translateX: spot.x * z.value + p.dx },
        { translateY: spot.y * z.value + p.dy },
        { scale: p.scale },
      ],
    };
  });
  // Kutu resmi ve adını tam kaplar; yerin noktası resmin tabanının ortasıdır.
  const half = Math.max(art.foot[0], name.size[0] / 2);
  const foot = art.foot[1];
  const box = { left: REACH - half, top: REACH - foot, width: half * 2, height: foot + Math.max(art.height - foot, name.size[1]), transformOrigin: [half, foot, 0] };
  return (
    <Animated.View style={[styles.spot, box, { zIndex: on ? 99 : order + 1 }, pose]}>
      <Pressable
        onPress={() => onPress(spot.id)}
        accessibilityRole="button"
        accessibilityLabel={spot.step ? `${spot.step}. ${spot.label}` : spot.label}
        aria-selected={on}
        style={StyleSheet.absoluteFill}
      >
        <Image source={only3x(night ? art.night : art.day)} fadeDuration={0} style={[styles.part, { left: half - art.foot[0], top: 0, width: art.width, height: art.height }]} />
        <Image source={only3x(night ? name.night : name.day)} fadeDuration={0} style={[styles.part, { left: half - name.size[0] / 2, top: foot, width: name.size[0], height: name.size[1] }]} />
        {on ? <View style={[styles.part, styles.chosen, { left: half - name.words / 2 - 1.5, top: foot + name.bottom - 0.5, width: name.words + 3, backgroundColor: night ? '#F6E7C9' : '#2B1A10', borderColor: night ? '#271812' : '#F8F0DE' }]} /> : null}
        {spot.step || spot.seen ? <Mark spot={spot} at={[half + art.badge[0], foot + art.badge[1]]} night={night} /> : null}
      </Pressable>
    </Animated.View>
  );
});

/** Resmin köşesindeki işaret: gezildiyse tik, rotadaysa sırası. */
function Mark({ spot, at, night }: { spot: MapSpot; at: [number, number]; night: boolean }) {
  const [paper, ink] = night ? ['#F6E7C9', '#271812'] : ['#2B1A10', '#F8F0DE'];
  return (
    <View style={[styles.mark, { left: at[0] - 10, top: at[1] - 10, backgroundColor: paper, borderColor: ink }]}>
      <Txt c={ink} maxFontSizeMultiplier={1} style={styles.markText}>{spot.seen ? '✓' : spot.step}</Txt>
    </View>
  );
}

/** Açığa kaydırılmış resimden gerçek noktasına inen ince çizgi. Resim yukarıdaysa adının altından başlar, yazının arkasından geçmez. */
const Thread = memo(function Thread({ spot, z, fit, far, color, paper }: { spot: MapSpot; z: SharedValue<number>; fit: number; far: number; color: string; paper: string }) {
  const under = spot.name[1];
  const endOf = (dy: number, scale: number) => {
    'worklet';
    return dy < 0 ? Math.min(0, dy + under * scale) : dy;
  };
  const at = useAnimatedStyle(() => {
    const p = poseOf(spot, z.value, far, fit);
    return {
      opacity: p.opacity * clamp((Math.hypot(p.dx, p.dy) - THREAD) / 6, 0, 1),
      transform: [{ translateX: spot.x * z.value }, { translateY: spot.y * z.value }, { rotate: `${Math.atan2(endOf(p.dy, p.scale), p.dx)}rad` }],
    };
  });
  const reach = useAnimatedStyle(() => {
    const p = poseOf(spot, z.value, far, fit);
    return { transform: [{ scaleX: Math.max(0.01, Math.hypot(p.dx, endOf(p.dy, p.scale))) }] };
  });
  return (
    <Animated.View style={[styles.spot, styles.point, at]}>
      <Animated.View style={[styles.thread, { backgroundColor: color, borderColor: paper }, reach]} />
      <View style={[styles.dot, { backgroundColor: color, borderColor: paper }]} />
    </Animated.View>
  );
});

/** Komşu ülkenin adı; yörenin bütününe bakarken okunur. */
function Country({ at, z, children }: { at: WorldPoint; z: SharedValue<number>; children: string }) {
  const style = useAnimatedStyle(() => ({ opacity: 1 - ramp(z.value, 0.012, 0.02), transform: [{ translateX: at.x * z.value }, { translateY: at.y * z.value }] }));
  return (
    <Animated.View style={[styles.spot, styles.point, style]}>
      <Txt v="smallStrong" c="ink3" maxFontSizeMultiplier={1.2} style={styles.country}>{children}</Txt>
    </Animated.View>
  );
}

/** Kullanıcının yeri. Toprak renklerinin arasında ilk bakışta seçilsin diye mavidir. */
function Here({ at, z }: { at: WorldPoint; z: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: at.x * z.value }, { translateY: at.y * z.value }] }));
  return (
    <Animated.View style={[styles.spot, styles.point, styles.above, style]}>
      <View style={styles.halo} />
      <View style={styles.me} />
    </Animated.View>
  );
}

const origin = 'left top' as const;

const styles = StyleSheet.create({
  box: { flex: 1, overflow: 'hidden' },
  layer: { position: 'absolute', left: 0, top: 0, width: 1, height: 1, transformOrigin: origin, pointerEvents: 'none' },
  pictures: { position: 'absolute', left: -REACH, top: -REACH, width: REACH * 2, height: REACH * 2 },
  sheet: { position: 'absolute', left: 0, top: 0, transformOrigin: origin },
  spot: { position: 'absolute' },
  point: { left: REACH, top: REACH, width: 1, height: 1, transformOrigin: origin },
  part: { position: 'absolute' },
  above: { zIndex: 100 },
  chosen: { height: 6.5, borderWidth: 1.5 },
  mark: { position: 'absolute', width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  markText: { fontFamily: fonts.uiStrong, fontSize: 12.5, lineHeight: 16, fontVariant: ['lining-nums'] },
  thread: { position: 'absolute', left: 0, top: -1.6, width: 1, height: 3.2, borderTopWidth: 0.9, borderBottomWidth: 0.9, transformOrigin: 'left center' },
  dot: { position: 'absolute', left: -4.5, top: -4.5, width: 9, height: 9, borderRadius: 5, borderWidth: 1.4 },
  country: { position: 'absolute', left: -80, top: -10, width: 160, textAlign: 'center' },
  halo: { position: 'absolute', left: -21, top: -21, width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(46,67,116,0.2)' },
  me: { position: 'absolute', left: -9, top: -9, width: 18, height: 18, borderRadius: 9, borderWidth: 3, borderColor: '#fff', backgroundColor: '#2E4374' },
});
