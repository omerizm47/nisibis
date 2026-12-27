import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, ScrollView, View, type ImageSourcePropType } from 'react-native';

import type { PlaceImageEntry } from '@/data/placeImages';
import { gutter, makeStyles } from '@/theme';
import { westToEast, westToEastStyle } from '@/utils/a11y';
import { assetSize } from '@/utils/asset';
import { Photo } from './Photo';
import { Txt } from './Txt';

function aspectOf(source: ImageSourcePropType): number {
  const size = assetSize(source);
  return size ? size.width / size.height : 4 / 3;
}

/** Fotoğraf ve köşesinde künyesi; haritanın kaynağı da aynı köşede yazar. */
function Credited({ image, width, height, index, total, side = 'right' }: { image: PlaceImageEntry; width: number; height: number; index: number; total: number; side?: 'left' | 'right' }) {
  const { t } = useTranslation();
  const s = useStyles();
  const { credit, license, sourceUrl, drawn } = image;
  return (
    <View style={{ width, height }}>
      <Photo source={image.source} style={{ width, height }} label={t('place.photoOf', { index, total })} />
      {credit ? (
        <Txt
          v="tiny"
          c="ink2"
          numberOfLines={2}
          maxFontSizeMultiplier={1.2}
          onPress={sourceUrl ? () => void Linking.openURL(sourceUrl) : undefined}
          accessibilityRole={sourceUrl ? 'link' : undefined}
          style={[s.credit, side === 'left' ? s.left : s.right]}
        >
          {drawn ? t('place.drawn') : license ? t('place.credit', { credit, license }) : t('place.creditOnly', { credit })}
        </Txt>
      ) : null}
    </View>
  );
}

/** Yerin ilk fotoğrafı, sayfanın eninde ve kırpılmadan. */
export function LeadPhoto({ images, width }: { images: PlaceImageEntry[]; width: number }) {
  const [first] = images;
  if (!first) return null;
  return <Credited image={first} width={width} height={Math.min(width / aspectOf(first.source), width * 1.18)} index={1} total={images.length} />;
}

/** Kalan fotoğraflar, temas baskısı gibi yan yana. */
export function PhotoStrip({ images, height, from = 0, total }: { images: PlaceImageEntry[]; height: number; from?: number; total: number }) {
  const [box, setBox] = useState(0);
  if (!images.length) return null;
  return (
    <ScrollView
      {...westToEast}
      horizontal
      showsHorizontalScrollIndicator={false}
      onLayout={(e) => setBox(e.nativeEvent.layout.width)}
      style={westToEastStyle}
      contentContainerStyle={{ gap: 8, paddingHorizontal: gutter }}
    >
      {images.map((image, i) => (
        <Credited key={i} image={image} width={Math.min(height * aspectOf(image.source), Math.max(200, box - gutter * 2))} height={height} index={from + i + 1} total={total} side="left" />
      ))}
    </ScrollView>
  );
}

const useStyles = makeStyles((c) => ({
  left: { left: 0 },
  right: { right: 0 },
  credit: { position: 'absolute', bottom: 0, maxWidth: '100%', paddingHorizontal: 6, paddingVertical: 1, fontSize: 11, lineHeight: 15, backgroundColor: c.ground },
}));
