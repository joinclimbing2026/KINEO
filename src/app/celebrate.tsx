import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Sparkle } from '@/components/Fox';
import { Button, Txt, gradeInfo } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { gymOf, useApp } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function Celebrate() {
  const { c } = useTheme();
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = useApp((s) => s.routes.find((x) => x.id === id));
  const gyms = useApp((s) => s.gyms);
  const av = useApp((s) => s.profile.avatar);
  const pop = useRef(new Animated.Value(0.4)).current;
  useEffect(() => { Animated.spring(pop, { toValue: 1, useNativeDriver: true, friction: 5 }).start(); }, [pop]);
  if (!r) return null;
  const g = gradeInfo(r, gymOf(gyms, r.gymId), t.lang).pill;
  const kind = r.status;
  const bg = kind === 'flash' ? '#3A3110' : kind === 'sent' ? '#0E3466' : c.card;
  const title = kind === 'flash' ? t('celFlash') : kind === 'sent' ? t('celSent') : t('celProject');
  const sub = kind === 'flash' ? t('celFlashS', { g }) : kind === 'sent' ? t('celSentS', { g }) : t('celProjS');
  const close = () => router.replace('/(tabs)/home');
  return (
    <View style={{ flex: 1, backgroundColor: c.overlay, justifyContent: 'center', padding: 24 }}>
      <Animated.View style={{ borderRadius: 24, backgroundColor: bg, padding: 24, alignItems: 'center', gap: 10, transform: [{ scale: pop }] }}>
        <View style={{ position: 'absolute', left: 30, top: 30 }}><Sparkle size={22} /></View>
        <View style={{ position: 'absolute', right: 36, top: 60 }}><Sparkle size={14} color="#FF7EB3" /></View>
        <View style={{ width: 170, height: 170, borderRadius: 85, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
          <Avatar cfg={av} pose={kind === 'project' ? 'think' : 'champ'} crop="bust" size={160} />
        </View>
        <Txt w={900} size={34} color="#FFFFFF">{title}</Txt>
        <Txt w={600} size={16} color="#FFFFFF" center>{sub}</Txt>
        <Button title={t('celBtn')} kind="light" onPress={close} style={{ alignSelf: 'stretch', marginTop: 8 }} />
        <Button title={t('celShare')} kind="ghost" onPress={() => router.replace({ pathname: '/route/[id]', params: { id: r.id } })} />
      </Animated.View>
    </View>
  );
}
