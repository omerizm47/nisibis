import type { ReactNode } from 'react';
import { View } from 'react-native';

import { gutter, makeStyles } from '@/theme';
import { Txt } from './Txt';

export function Section({ title, children }: { title: string; children: ReactNode }) {
  const s = useStyles();
  return (
    <View style={s.section}>
      <Txt v="heading" heading>{title}</Txt>
      {children}
    </View>
  );
}

/** Kısa notlar; ikinci satır birincinin altında hizalanır. */
export function Notes({ items }: { items: string[] }) {
  const s = useStyles();
  return (
    <View style={s.notes}>
      {items.map((item) => (
        <View key={item} style={s.note}>
          <Txt v="read" c="ink3">–</Txt>
          <Txt v="read" style={s.text}>{item}</Txt>
        </View>
      ))}
    </View>
  );
}

export interface TableRow {
  label: string;
  value?: string;
  alert?: boolean;
  /** Karşılığın altındaki bağlantı. */
  link?: { label: string; onPress: () => void };
}

/** Bilgi cetveli: solda ne olduğu, sağda karşılığı. */
export function Table({ rows }: { rows: TableRow[] }) {
  const s = useStyles();
  return (
    <View style={s.table}>
      {rows.map(({ label, value, alert, link }) => (
        <View key={label + value} style={s.tableRow} accessible={!link} accessibilityLabel={`${label}: ${value}`}>
          <Txt v="small" c="ink3" style={s.label}>{label}</Txt>
          <View style={s.text}>
            {value ? <Txt v="ui" c={alert ? 'alert' : 'ink'}>{value}</Txt> : null}
            {link ? <Txt v="uiStrong" c="accent" onPress={link.onPress} accessibilityRole="link" style={s.link}>{link.label}</Txt> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  section: { marginHorizontal: gutter, paddingBottom: 34, gap: 10 },
  notes: { gap: 8 },
  note: { flexDirection: 'row', gap: 10 },
  text: { flex: 1 },
  table: { borderTopWidth: 1.5, borderTopColor: c.ink },
  tableRow: { flexDirection: 'row', alignItems: 'baseline', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.line },
  label: { width: 104 },
  link: { alignSelf: 'flex-start', textDecorationLine: 'underline' },
}));
