import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/penny/UI';
import { useDesign } from '@/constants/design';

export default function TabLayout() {
  const { palette } = useDesign();
  const insets = useSafeAreaInsets();
  return <Tabs screenOptions={{
    headerShown: false,
    tabBarActiveTintColor: palette.primary,
    tabBarInactiveTintColor: palette.text,
    tabBarStyle: { backgroundColor: palette.background, borderTopColor: palette.line, height: 70 + insets.bottom, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 10), elevation: 0 },
    tabBarLabelStyle: { fontSize: 12, fontWeight: '500', marginTop: 3 },
    tabBarItemStyle: { paddingBottom: 8 },
    sceneStyle: { backgroundColor: palette.background },
  }}>
    <Tabs.Screen name="index" options={{ title: 'Start', tabBarIcon: ({ focused }) => <Icon name={focused ? 'home' : 'home-outline'} color={focused ? palette.primary : palette.text} size={24} /> }} />
    <Tabs.Screen name="transactions" options={{ title: 'Transakcje', tabBarIcon: ({ focused }) => <Icon name="list-outline" color={focused ? palette.primary : palette.text} size={26} /> }} />
    <Tabs.Screen name="statistics" options={{ title: 'Statystyki', tabBarIcon: ({ focused }) => <Icon name="stats-chart-outline" color={focused ? palette.primary : palette.text} size={24} /> }} />
    <Tabs.Screen name="two" options={{ href: null }} />
  </Tabs>;
}
