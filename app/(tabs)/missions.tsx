import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';

import { Header, TaskRow, Txt } from '@/components';
import { useCity, useContent, useProgress, useStatusBar, useTasks } from '@/hooks';
import { gutter, makeStyles } from '@/theme';

/** Orada ne yapayım? Yerler sayfasındaki gibi önce yürünenler, sonra arabayla gidilenler; en sonda her yerde yapılabilenler. */
export default function MissionsScreen() {
  const { t } = useTranslation();
  const s = useStyles();
  const { city, cityId } = useCity();
  const { cityName } = useContent();
  const tasks = useTasks();
  const { doneTaskCount: count } = useProgress();
  useStatusBar('ground');

  const total = tasks.length;
  const byCar = new Set(city.places.filter((p) => p.visit.byCar).map((p) => p.id));
  const groups = [
    { title: t('places.onFoot'), list: tasks.filter((q) => q.relatedPoiId && !byCar.has(q.relatedPoiId)) },
    { title: t('places.byCar'), list: tasks.filter((q) => q.relatedPoiId && byCar.has(q.relatedPoiId)) },
    { title: t('missions.anywhere'), list: tasks.filter((q) => !q.relatedPoiId) },
  ];

  return (
    <View style={s.screen}>
      <Header />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.page}>
        <View style={s.head} accessibilityLiveRegion="polite">
          <Txt v="title" heading>{t(count === total ? 'missions.all' : count ? 'missions.progress' : 'missions.fresh', { count, total, city: cityName(cityId) })}</Txt>
          <Txt v="ui" c="ink2">{t('missions.hint')}</Txt>
        </View>
        {groups.map(({ title, list }) => (list.length ? (
          <View key={title} style={s.group}>
            <Txt v="heading" heading style={s.groupTitle}>{title}</Txt>
            {list.map((task) => <TaskRow key={task.id} task={task} linked />)}
          </View>
        ) : null))}
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  screen: { flex: 1, backgroundColor: c.ground },
  page: { paddingBottom: 34 },
  head: { gap: 4, paddingHorizontal: gutter, paddingTop: 20 },
  group: { paddingHorizontal: gutter, paddingTop: 26 },
  groupTitle: { paddingBottom: 8, borderBottomWidth: 1.5, borderBottomColor: c.ink },
}));
