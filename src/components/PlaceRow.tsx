import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { getPlaceImageSource } from '@/data/placeImages';
import { useContent, useProgress } from '@/hooks';
import { fonts, makeStyles } from '@/theme';
import type { Place } from '@/types';
import { decorative } from '@/utils/a11y';
import { hapticLight } from '@/utils/haptics';
import { Photo } from './Photo';
import { Txt } from './Txt';

interface PlaceRowProps {
  place: Place;
  onPress: () => void;
  /** Adın altındaki satır: ne olduğu, uzaklığı ya da uyarı. */
  meta?: string;
  warn?: boolean;
  /** Rotadaki sırası. */
  step?: number;
}

/** Listede bir yer: fotoğrafı, adı, bir satır bilgi. Haritadaki gibi, gezilende tik vardır. */
export function PlaceRow({ place, onPress, meta, warn = false, step }: PlaceRowProps) {
  const { t } = useTranslation();
  const s = useStyles();
  const name = useContent().nameOf(place);
  const seen = useProgress().isSeen(place.id);
  return (
    <Pressable
      onPress={() => {
        hapticLight();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={[step ? `${step}.` : null, seen ? t('map.seenPlace', { place: name }) : name, meta].filter(Boolean).join(' ')}
      style={({ pressed }) => [s.row, pressed && s.pressed]}
    >
      <View>
        <Photo source={getPlaceImageSource(place)} style={s.photo} />
        {seen || step ? (
          <View {...decorative} style={s.mark}>
            <Txt c="ground" maxFontSizeMultiplier={1} style={s.markText}>{seen ? '✓' : step}</Txt>
          </View>
        ) : null}
      </View>
      <View style={s.words}>
        <Txt v="name">{name}</Txt>
        {meta ? <Txt v="small" c={warn ? 'alert' : 'ink2'}>{meta}</Txt> : null}
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.line },
  pressed: { opacity: 0.6 },
  photo: { width: 96, height: 72 },
  mark: {
    position: 'absolute', start: -5, top: -5, width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: c.ground, backgroundColor: c.ink,
    alignItems: 'center', justifyContent: 'center',
  },
  markText: { fontFamily: fonts.uiStrong, fontSize: 14.5, lineHeight: 18, fontVariant: ['lining-nums'] },
  words: { flex: 1, gap: 2 },
}));
