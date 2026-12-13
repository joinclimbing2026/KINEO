import { Tabs } from 'expo-router';
import React from 'react';
import { TabBar } from '@/components/TabBar';
import { useTheme } from '@/lib/theme';

export default function TabsLayout() {
  const { c } = useTheme();
  return (
    <Tabs tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.bg } }}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="board" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
