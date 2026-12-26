import { Tabs } from 'expo-router';

import { TabBar } from '@/components';
import { useOnboarding } from '@/hooks';
import { useTheme } from '@/theme';

export default function TabsLayout() {
  const { completed } = useOnboarding();
  const { c } = useTheme();

  if (completed === null) return null;

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.ground } }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="places" />
      <Tabs.Screen name="routes" />
      <Tabs.Screen name="missions" />
    </Tabs>
  );
}
