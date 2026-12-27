import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { PRINTS, sheet, stopOf, type Phase, type Piece, type PrintedStop } from '@/art/print';
import { useContent } from '@/hooks/useContent';
import { fonts } from '@/theme';
import type { CityId, Place } from '@/types';
import { decorative, westToEast, westToEastStyle } from '@/utils/a11y';
import { only3x } from '@/utils/asset';
import { hapticSelection } from '@/utils/haptics';
import { wireThrough } from '@/utils/route';
import { Txt } from './Txt';

/** Gezilen durağın üstüne konan parça: gündüz boyası, gece ışığı. */
const pieceOf = (stop: PrintedStop, phase: Phase): Piece => (phase === 'day' ? stop.day : phase === 'gold' ? stop.gold : stop.light);

function PieceImage({ piece, scale, top = 0 }: { piece: Piece; scale: number; top?: number }) {
  const [x, y, w, h] = piece.box;
  return <Image source={only3x(piece.source)} fadeDuration={0} style={{ position: 'absolute', left: x * scale, top: (y + top) * scale, width: w * scale, height: h * scale }} />;
}

interface PrintProps {
  cityId: CityId;
  phase: Phase;
  scale: number;
  seen: ReadonlySet<string>;
}

/** Şehrin baskısı: gezilmemiş durak yalnızca çizgidir, gezilen boyalı. */
function Print({ cityId, phase, scale, seen }: PrintProps) {
  const p = PRINTS[cityId];
  const width = p.width * scale;
  const height = p.height * scale;
  const [left, right] = p.phases[phase];
  return (
    <View style={{ width, height }}>
      <Image source={only3x(left)} resizeMode="stretch" fadeDuration={0} style={[styles.half, { left: 0, width: width * p.split + 0.5, height }]} />
      <Image source={only3x(right)} resizeMode="stretch" fadeDuration={0} style={[styles.half, { left: width * p.split, width: width * (1 - p.split), height }]} />
      {p.stops.map((s) => (seen.has(s.id) ? <PieceImage key={s.id} piece={pieceOf(s, phase)} scale={scale} /> : null))}
    </View>
  );
}

const useSeen = (ids: readonly string[]) => useMemo(() => new Set(ids), [ids]);

interface PanoramaProps {
  cityId: CityId;
  places: Place[];
  phase: Phase;
  seen: readonly string[];
  onSelect: (placeId: string) => void;
  width: number;
  height: number;
}

/** Şehrin ovadan görünüşü. Yana kaydırılır; yapının kendisine dokunulunca sayfası açılır. */
export function Panorama({ cityId, places, phase, seen, onSelect, width, height }: PanoramaProps) {
  const { t } = useTranslation();
  const { nameOf } = useContent();
  const print = PRINTS[cityId];
  const scale = Math.max(height / print.height, width / print.width);
  const seenSet = useSeen(seen);
  // Resim ortasından açılır; kenarları yarım kaldığı için kaydığı da belli olur.
  const middle = Math.max(0, (print.width * scale - width) / 2);
  const ref = useRef<ScrollView>(null);
  // Küçük yapılar büyüklerin önünde dokunulabilsin diye büyükten küçüğe dizilir.
  const targets = useMemo(
    () => places
      .map((p) => ({ p, at: stopOf(cityId, p.id) }))
      .filter((q): q is { p: Place; at: PrintedStop } => q.at != null)
      .sort((a, b) => b.at.day.box[2] * b.at.day.box[3] - a.at.day.box[2] * a.at.day.box[3]),
    [cityId, places],
  );
  return (
    <View {...westToEast} style={[{ width, height, backgroundColor: sheet.cloth, overflow: 'hidden' }, westToEastStyle]}>
      <ScrollView
        key={cityId}
        ref={ref}
        horizontal
        contentOffset={{ x: middle, y: 0 }}
        onLayout={() => ref.current?.scrollTo({ x: middle, animated: false })}
        showsHorizontalScrollIndicator={false}
        overScrollMode="never"
        bounces={false}
        contentContainerStyle={{ width: print.width * scale, height }}
      >
        {/* Yükseklik yetmezse gökten kesilir, şehrin ayağı hep görünür. */}
        <View style={styles.standing}><Print cityId={cityId} phase={phase} scale={scale} seen={seenSet} /></View>
        {targets.map(({ p, at }) => {
          const [x, y, w, h] = at.day.box;
          return (
            <Pressable
              key={p.id}
              onPress={() => {
                hapticSelection();
                onSelect(p.id);
              }}
              accessibilityRole="button"
              accessibilityLabel={seenSet.has(p.id) ? t('map.seenPlace', { place: nameOf(p) }) : nameOf(p)}
              style={{ position: 'absolute', left: x * scale - 5, top: height - (print.height - y) * scale - 5, width: w * scale + 10, height: h * scale + 10 }}
            />
          );
        })}
      </ScrollView>
    </View>
  );
}

interface PlaceOnPrintProps {
  cityId: CityId;
  placeId: string;
  phase: Phase;
  seen: readonly string[];
  /** Az önce gezildi: resim gözünün önünde boyanır. */
  fresh: boolean;
  width: number;
  height: number;
}

/** Resimde gezilen yerin çevresi. */
export function PlaceOnPrint({ cityId, placeId, phase, seen, fresh, width, height }: PlaceOnPrintProps) {
  const still = useReducedMotion();
  const print = PRINTS[cityId];
  const stop = stopOf(cityId, placeId);
  const others = useMemo(() => new Set(seen.filter((id) => id !== placeId)), [seen, placeId]);
  const paint = useSharedValue(fresh && !still ? 0 : 1);
  useEffect(() => {
    // Sayfa resme kayarken beklenir, boya sonra sürülür.
    paint.value = withDelay(450, withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad) }));
  }, [paint]);
  const painting = useAnimatedStyle(() => ({ opacity: paint.value }));
  if (!stop) return null;

  const [x, y, w, h] = stop.day.box;
  // Baskı bundan çok büyütülürse çizgisi yumuşar.
  const scale = Math.max(width / print.width, Math.min(1.45, (width * 0.62) / w, (height * 0.78) / h));
  const left = Math.min(0, Math.max(width - print.width * scale, width / 2 - (x + w / 2) * scale));
  const top = Math.min(0, Math.max(height - print.height * scale, height / 2 - (y + h / 2) * scale));
  return (
    <View {...westToEast} {...decorative} style={[{ width, height, overflow: 'hidden' }, westToEastStyle]}>
      <View style={{ position: 'absolute', left, top }}>
        <Print cityId={cityId} phase={phase} scale={scale} seen={others} />
        <Animated.View style={[StyleSheet.absoluteFill, painting]}>
          <PieceImage piece={pieceOf(stop, phase)} scale={scale} />
        </Animated.View>
      </View>
    </View>
  );
}

interface RouteOnPrintProps {
  cityId: CityId;
  stops: Place[];
  phase: Phase;
  seen: readonly string[];
  width: number;
  height: number;
}

/** Rotanın rengi haritada da burada da aynıdır. */
const ROUTE = '#B23E1B';
/** Sıra numarasının dairesi. */
const STEP = 24;

/** Rota, şehrin resmi üstünde: durakları sırasıyla birbirine bağlayan kırmızı iz. */
export function RouteOnPrint({ cityId, stops, phase, seen, width, height }: RouteOnPrintProps) {
  const print = PRINTS[cityId];
  const seenSet = useSeen(seen);
  // Numara yapının ayağında durur, kendisini örtmez.
  const points = stops.map((p) => stopOf(cityId, p.id)).filter((p): p is PrintedStop => p != null)
    .map(({ id, day: { box: [bx, by, bw, bh] } }) => ({ id, x: bx + bw / 2, y: by + bh + 5 }));
  if (!points.length) return null;
  // Bütün duraklar çerçeveye sığar; aralarındaki boşluk ortalanır.
  const span = (values: number[]) => ({ from: Math.min(...values), to: Math.max(...values) });
  const x = span(points.map((p) => p.x));
  const y = span(points.map((p) => p.y));
  const scale = Math.max(width / print.width, Math.min(1.12, (width - 76) / Math.max(1, x.to - x.from), (height - 92) / Math.max(1, y.to - y.from)));
  const tall = Math.min(height, print.height * scale);
  const place = (box: number, drawn: number, { from, to }: { from: number; to: number }) => Math.min(0, Math.max(box - drawn, box / 2 - ((from + to) / 2) * scale));
  const left = place(width, print.width * scale, x);
  const top = place(tall, print.height * scale, y);
  const at = points.map((p) => ({ x: p.x * scale + left, y: Math.min(tall - STEP / 2 - 4, p.y * scale + top) }));
  const d = wireThrough(at);
  return (
    <View {...westToEast} {...decorative} style={[{ width, height: tall, overflow: 'hidden' }, westToEastStyle]}>
      <View style={{ position: 'absolute', left, top }}>
        <Print cityId={cityId} phase={phase} scale={scale} seen={seenSet} />
      </View>
      <Svg width={width} height={tall} style={StyleSheet.absoluteFill}>
        <Path d={d} stroke={sheet.cloth} strokeWidth={5.5} strokeLinecap="round" fill="none" />
        <Path d={d} stroke={ROUTE} strokeWidth={3} strokeLinecap="round" fill="none" />
      </Svg>
      {at.map((p, i) => (
        <View key={points[i].id} style={[styles.stop, { left: p.x - STEP / 2, top: p.y - STEP / 2 }]}>
          <Txt c={sheet.cloth} maxFontSizeMultiplier={1} style={styles.step}>{seenSet.has(points[i].id) ? '✓' : i + 1}</Txt>
        </View>
      ))}
    </View>
  );
}

interface CoverProps {
  cityId: CityId;
  phase: Phase;
  width: number;
  height: number;
  /** Resmin ortaya alınacak noktası. */
  focus: number;
}

/** Resmin kaydırılmayan bir parçası; her durağı boyalıdır. */
export function Cover({ cityId, phase, width, height, focus }: CoverProps) {
  const print = PRINTS[cityId];
  const all = useMemo(() => new Set(print.stops.map((s) => s.id)), [print]);
  const scale = Math.max(width / print.width, height / print.height);
  const left = Math.min(0, Math.max(width - print.width * scale, width / 2 - focus * scale));
  return (
    <View {...westToEast} {...decorative} style={[{ width, height, overflow: 'hidden' }, westToEastStyle]}>
      <View style={{ position: 'absolute', left, bottom: 0 }}>
        <Print cityId={cityId} phase={phase} scale={scale} seen={all} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  half: { position: 'absolute', top: 0 },
  standing: { position: 'absolute', left: 0, bottom: 0 },
  stop: { position: 'absolute', width: STEP, height: STEP, borderRadius: STEP / 2, borderWidth: 1.5, borderColor: sheet.cloth, backgroundColor: sheet.ink, alignItems: 'center', justifyContent: 'center' },
  step: { fontFamily: fonts.uiStrong, fontSize: 15, lineHeight: 19, fontVariant: ['lining-nums'] },
});
