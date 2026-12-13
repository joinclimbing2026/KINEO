import { router } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { FoxClimb } from '@/components/Fox';
import { HoldLoader, WallPattern } from '@/components/Holds';
import { Txt } from '@/components/ui';
import { useT } from '@/lib/i18n';

/** Climbing intro splash — shown on first entry to a sport and when switching sport. */
export default function SportIntro() {
  const t = useT();
  const done = useRef(false);
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.timing(y, { toValue: 1, duration: 3200, easing: Easing.linear, useNativeDriver: true }));
    a.start();
    const id = setTimeout(go, 2800);
    return () => { a.stop(); clearTimeout(id); };
  }, []);
  function go() { if (done.current) return; done.current = true; router.replace('/onboarding/gym'); }
  return (
    <Pressable accessibilityLabel={t('next')} onPress={go} style={{ flex: 1, backgroundColor: '#2265C2', alignItems: 'center', overflow: 'hidden' }}>
      <Animated.View style={[StyleSheet.absoluteFill, { top: -320, transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, 320] }) }] }]}>
        <WallPattern />
      </Animated.View>
      <View style={{ marginTop: 120 }}><FoxClimb width={250} anim /></View>
      <Txt brand w={900} size={15} color="#FFFFFF" style={{ letterSpacing: 5, opacity: 0.75, marginTop: 30 }}>KINEO</Txt>
      <Txt w={900} size={52} color="#FFFFFF" style={{ lineHeight: 64 }}>{t('climb')}</Txt>
      <Txt w={600} size={17} color="#FFFFFF" style={{ opacity: 0.92 }}>{t('introS')}</Txt>
      <View style={{ position: 'absolute', bottom: 66 }}><HoldLoader onBlue /></View>
    </Pressable>
  );
}
