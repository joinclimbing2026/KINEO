import { router } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { Fox, Wordmark } from '@/components/Fox';
import { Txt } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { REMOTE } from '@/lib/remote';
import { useApp } from '@/lib/store';
import { syncAll } from '@/lib/sync';
import { useTheme } from '@/lib/theme';

/** Brand splash → login / onboarding / home. */
export default function Splash() {
  const { c } = useTheme();
  const t = useT();
  const done = useRef(false);
  const go = async () => {
    if (done.current) return;
    done.current = true;
    if (REMOTE) {
      const has = await syncAll(); // false = no session
      if (!has) useApp.setState({ signedIn: false });
    }
    const s = useApp.getState();
    router.replace(!s.signedIn ? '/login' : !s.onboarded ? '/onboarding/about' : '/(tabs)/home');
  };
  useEffect(() => { const id = setTimeout(go, 2400); return () => clearTimeout(id); }, []);
  return (
    <Pressable accessibilityLabel="Kineo" onPress={go} style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', width: 340, height: 340, borderRadius: 170, backgroundColor: c.glow, top: '22%' }} />
      <Fox width={270} pose="wave" happy anim />
      <View style={{ marginTop: 18 }}><Wordmark size={64} color={c.brand} /></View>
      <Txt brand w={800} size={13} color={c.brand} style={{ letterSpacing: 4, opacity: 0.85, marginTop: 8 }}>{t('tagline')}</Txt>
      <Dots />
    </Pressable>
  );
}

function Dots() {
  const { c } = useTheme();
  const v = useRef([0, 1, 2].map(() => new Animated.Value(0.35))).current;
  useEffect(() => {
    const anims = v.map((x, i) => Animated.loop(Animated.sequence([
      Animated.delay(i * 150), Animated.timing(x, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(x, { toValue: 0.35, duration: 300, useNativeDriver: true }), Animated.delay(450 - i * 150),
    ])));
    anims.forEach((a) => a.start());
    return () => anims.forEach((a) => a.stop());
  }, [v]);
  const cols = [c.brand, '#FFC431', c.brand];
  return (
    <View style={{ position: 'absolute', bottom: 72, flexDirection: 'row', gap: 8 }}>
      {v.map((x, i) => <Animated.View key={i} style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: cols[i], opacity: x }} />)}
    </View>
  );
}
