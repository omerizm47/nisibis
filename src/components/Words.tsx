import { Pressable, View } from 'react-native';

import { makeStyles } from '@/theme';
import { hapticSelection } from '@/utils/haptics';
import { Txt } from './Txt';

interface WordsProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}

/** Yan yana sözcüklerden biri seçilir; seçili olan kalın çizgilidir. */
export function Words<T extends string>({ options, value, onChange }: WordsProps<T>) {
  const s = useStyles();
  return (
    <View style={s.row} accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => {
              hapticSelection();
              onChange(o.value);
            }}
            hitSlop={{ top: 6, bottom: 6 }}
            accessibilityRole="radio"
            aria-checked={on}
            style={[s.word, on && s.on]}
          >
            <Txt v={on ? 'uiStrong' : 'ui'} c={on ? 'ink' : 'ink3'}>{o.label}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  row: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 20, rowGap: 6 },
  word: { minHeight: 34, justifyContent: 'center', borderBottomWidth: 4, borderBottomColor: 'transparent' },
  on: { borderBottomColor: c.ink },
}));
