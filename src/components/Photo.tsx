import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';

interface PhotoProps {
  source: ImageSourcePropType;
  style?: StyleProp<ViewStyle>;
  /** Ekran okuyucuya söylenir; verilmezse fotoğraf süs sayılır. */
  label?: string;
}

/** Fotoğrafı yumuşakça açar; yüklenemezse boş bir yüzey kalır. */
export function Photo({ source, style, label }: PhotoProps) {
  const { c } = useTheme();
  const opacity = useRef(new Animated.Value(0)).current;
  const [failed, setFailed] = useState(false);

  const reveal = () => Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: false }).start();

  // Paketli görsel mount'tan önce hazır olabilir ve onLoad hiç gelmeyebilir;
  // kare boş kalmasın diye kısa bir süre sonra her durumda açılır.
  useEffect(() => {
    const id = setTimeout(reveal, 60);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => setFailed(false), [source]);

  return (
    <View style={[styles.box, { backgroundColor: c.sunken }, style]} accessible={!!label} accessibilityRole={label ? 'image' : undefined} accessibilityLabel={label}>
      {failed ? null : (
        <Animated.Image
          source={source}
          resizeMode="cover"
          resizeMethod="resize"
          onLoad={reveal}
          onError={() => setFailed(true)}
          style={[styles.image, { opacity }]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden' },
  image: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
});
