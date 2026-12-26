import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { useBack } from '@/hooks';
import { makeStyles } from '@/theme';
import { Button, IconButton } from './Button';
import { HEADER } from './Header';
import { Txt } from './Txt';

interface TopBarProps {
  /** Sayfanın kendi büyük başlığı varsa verilmez. */
  title?: string;
  onShare?: () => void;
}

/** Geri dönüş, sayfanın adı ve paylaşma. Sayfa bunun altından kayar. */
export function TopBar({ title, onShare }: TopBarProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const back = useBack();
  const s = useStyles();
  return (
    <View style={[s.bar, { height: insets.top + HEADER, paddingTop: insets.top }]}>
      <IconButton icon="back" label={t('common.back')} onPress={back} />
      <Txt v="uiStrong" numberOfLines={1} style={s.title}>{title}</Txt>
      {onShare ? <Button label={t('common.share')} kind="link" onPress={onShare} style={s.share} /> : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4, backgroundColor: c.ground, borderBottomWidth: 1.5, borderBottomColor: c.ink },
  title: { flex: 1 },
  share: { alignSelf: 'center', marginHorizontal: 16 },
}));
