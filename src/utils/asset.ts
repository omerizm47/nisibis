import { Image, Platform, type ImageSourcePropType } from 'react-native';

/** Paketli görselin boyu. Telefonda kaynak bir numaradır, web'de boyunu kendi taşır. */
export function assetSize(source: ImageSourcePropType): { width: number; height: number } | null {
  const asset = typeof source === 'number' ? Image.resolveAssetSource(source) : (source as { width?: number; height?: number });
  return asset?.width && asset.height ? { width: asset.width, height: asset.height } : null;
}

/**
 * Yalnızca @3x boyu olan görsel: baskılar ve harita paftaları. Expo'nun yayımlanan web çıktısı
 * dosyayı bu ekle yazar ama adrese eklemez, görsel bulunamaz. Telefonda adres doğrudur.
 */
export function only3x(source: ImageSourcePropType): ImageSourcePropType {
  const { uri } = source as { uri?: string };
  if (Platform.OS !== 'web' || __DEV__ || !uri || uri.includes('@3x')) return source;
  return { ...(source as object), uri: uri.replace(/\.\w+$/, '@3x$&') };
}
