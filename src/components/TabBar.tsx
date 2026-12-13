import type { BottomTabBarProps } from 'expo-router/tabs';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { FoxIcon, Sparkle } from './Fox';
import { Txt } from './ui';
import { FLAGS } from '@/lib/flags';
import { useT } from '@/lib/i18n';

const NAVY = '#083A77', YEL = '#FFC431';

function TabIcon({ name, color }: { name: string; color: string }) {
  if (name === 'home') return <Svg width={22} height={22} viewBox="0 0 24 24"><Path d="M4 11 L12 4 L20 11 V20 H4 Z" fill={color} /></Svg>;
  if (name === 'board') return <Svg width={22} height={22} viewBox="0 0 24 24"><Path d="M5 20 V12 H9 V20 Z M10 20 V6 H14 V20 Z M15 20 V9 H19 V20 Z" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" /></Svg>;
  return <Svg width={22} height={22} viewBox="0 0 24 24"><Circle cx={12} cy={8} r={4} fill="none" stroke={color} strokeWidth={2} /><Path d="M4.5 20 C5.5 15.5 18.5 15.5 19.5 20" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" /></Svg>;
}

/** Floating pill nav: Home · Leaderboard · (+) · Profile, plus the Ask Kineo fox button. */
export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const t = useT();
  const labels: Record<string, string> = { home: t.lang === 'th' ? 'หน้าแรก' : 'Home', board: t.lang === 'th' ? 'อันดับ' : 'Ranks', profile: t.lang === 'th' ? 'โปรไฟล์' : 'Profile' };
  const routes = state.routes.filter((r) => FLAGS.board || r.name !== 'board');
  const item = (i: number) => {
    const r = routes[i];
    if (!r) return null;
    const on = state.routes[state.index]?.key === r.key;
    return (
      <Pressable key={r.key} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={labels[r.name]} onPress={() => navigateToTab(r.key)}
        style={{ height: 52, minWidth: on ? 0 : 48, paddingHorizontal: on ? 18 : 10, borderRadius: 26, backgroundColor: on ? YEL : 'transparent', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <TabIcon name={r.name} color={on ? NAVY : '#FFFFFF'} />
        {on ? <Txt w={800} size={14} color={NAVY}>{labels[r.name]}</Txt> : null}
      </Pressable>
    );
  };
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingBottom: Math.max(insets.bottom, 12), paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={{ flex: 1, height: 64, borderRadius: 32, backgroundColor: NAVY, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 8 }}>
        {routes.slice(0, -1).map((_, i) => item(i))}
        <Pressable accessibilityRole="button" accessibilityLabel="Log route" onPress={() => router.push('/log')}
          style={({ pressed }) => ({ width: 52, height: 52, borderRadius: 26, backgroundColor: '#2A7AD1', alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.94 : 1 }] })}>
          <Svg width={24} height={24} viewBox="0 0 24 24"><Path d="M12 5 V19 M5 12 H19" stroke="#FFF" strokeWidth={3} strokeLinecap="round" /></Svg>
        </Pressable>
        {item(routes.length - 1)}
      </View>
      {FLAGS.ai ? <Pressable accessibilityRole="button" accessibilityLabel={t('askKineo')} onPress={() => router.push('/ai')}
        style={({ pressed }) => ({ width: 62, height: 62, borderRadius: 31, borderWidth: 3, borderColor: YEL, overflow: 'visible', transform: [{ scale: pressed ? 0.94 : 1 }] })}>
        <View style={{ width: 56, height: 56, borderRadius: 28, overflow: 'hidden' }}><FoxIcon size={56} round /></View>
        <View style={{ position: 'absolute', top: -6, right: -6 }}><Sparkle size={20} /></View>
      </Pressable> : null}
    </View>
  );
}
