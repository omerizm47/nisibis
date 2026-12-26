import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { getPlaceById, useCity, useContent, useProgress } from '@/hooks';
import { makeStyles, useTheme } from '@/theme';
import type { TourTask } from '@/types';
import { decorative } from '@/utils/a11y';
import { hapticLight, hapticSuccess } from '@/utils/haptics';
import { Icon } from './Icon';
import { PinPicture } from './PinPicture';
import { Txt } from './Txt';

interface TaskRowProps {
  task: TourTask;
  /** Yapılacağı yerin haritadaki resmi ve sayfasına götüren bağlantı. Yerin kendi sayfasında gerekmez. */
  linked?: boolean;
  /** Görev tamam diye işaretlendi. */
  onDone?: () => void;
}

/** Bir görev. İşaretlenince yeri de gezilmiş sayılır. */
export function TaskRow({ task, linked = false, onDone }: TaskRowProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { c } = useTheme();
  const s = useStyles();
  const { cityId } = useCity();
  const { cityName, nameOf, taskOf } = useContent();
  const { isTaskDone, toggleTask } = useProgress();
  const done = isTaskDone(task.id);
  const { title, description } = taskOf(task);
  const place = task.relatedPoiId ? getPlaceById(task.relatedPoiId) : undefined;
  const link = place
    ? { label: nameOf(place), open: () => router.push(`/place/${place.id}`) }
    : task.opens
      ? { label: t('story.open', { city: cityName(cityId) }), open: () => router.push(`/${task.opens}`) }
      : null;

  return (
    <View style={s.row}>
      <View style={s.line}>
        <Pressable
          onPress={() => {
            if (!toggleTask(task.id)) return;
            (done ? hapticLight : hapticSuccess)();
            if (!done) onDone?.();
          }}
          accessibilityRole="checkbox"
          aria-checked={done}
          accessibilityLabel={`${title}. ${description}`}
          style={({ pressed }) => [s.main, pressed && s.pressed]}
        >
          <View style={[s.box, done && s.done]}>{done ? <Icon name="check" size={18} color={c.onOchre} /> : null}</View>
          <View style={s.words}>
            <Txt v="name">{title}</Txt>
            <Txt v="small" c="ink2">{description}</Txt>
          </View>
        </Pressable>
        {linked && place && link ? (
          // Ekran okuyucuya aynı yere götüren yazılı bağlantı yeter.
          <Pressable {...decorative} tabIndex={-1} onPress={link.open} hitSlop={6}>
            <PinPicture id={place.id} height={46} maxWidth={56} />
          </Pressable>
        ) : null}
      </View>
      {linked && link ? (
        <Txt v="smallStrong" c="accent" onPress={link.open} accessibilityRole="link" style={s.link}>{link.label}</Txt>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  row: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.line },
  line: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  main: { flex: 1, flexDirection: 'row', gap: 13 },
  pressed: { opacity: 0.6 },
  box: { width: 24, height: 24, marginTop: 1, borderWidth: 1.5, borderColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  done: { backgroundColor: c.ochre },
  words: { flex: 1, gap: 2 },
  link: { alignSelf: 'flex-start', marginStart: 37, paddingVertical: 5, textDecorationLine: 'underline' },
}));
