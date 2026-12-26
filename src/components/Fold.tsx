import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { gutter, makeStyles } from '@/theme';
import { hapticLight } from '@/utils/haptics';
import { Txt } from './Txt';

/** İsteyenin açtığı bölüm. Sayfa kısa kalır, bilgi kaybolmaz. */
export function Fold({ title, children }: { title: string; children: ReactNode }) {
  const { t } = useTranslation();
  const s = useStyles();
  const [open, setOpen] = useState(false);
  return (
    <View style={s.fold}>
      <Pressable
        onPress={() => {
          hapticLight();
          setOpen((v) => !v);
        }}
        accessibilityRole="button"
        aria-expanded={open}
        style={({ pressed }) => [s.head, pressed && s.pressed]}
      >
        <Txt v="name" style={s.title}>{title}</Txt>
        <Txt v="uiStrong" c="accent" style={s.word}>{t(open ? 'common.hide' : 'common.show')}</Txt>
      </Pressable>
      {open ? <View style={s.body}>{children}</View> : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  fold: { marginHorizontal: gutter, borderTopWidth: 1, borderTopColor: c.line },
  head: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 58, paddingVertical: 10 },
  pressed: { opacity: 0.6 },
  title: { flex: 1 },
  word: { textDecorationLine: 'underline' },
  body: { gap: 10, paddingBottom: 26 },
}));
