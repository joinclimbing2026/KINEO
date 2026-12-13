import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { FoxIcon, Sparkle } from './Fox';
import { Button, Icon, Txt } from './ui';
import { useT } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

/** Blurs whatever is behind it and shows a Pro upsell card. */
export function LockOverlay({ title, sub, onLater, laterLabel, fox, top = 40 }: { title: string; sub: string; onLater: () => void; laterLabel: string; fox?: boolean; top?: number }) {
  const { c, dark } = useTheme();
  const t = useT();
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 5 }]}>
      <BlurView intensity={28} tint={dark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
      <View style={{ position: 'absolute', left: 20, right: 20, top, padding: 22, paddingBottom: 12, borderRadius: 20, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, alignItems: 'center', gap: 10, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 10 }}>
        {fox ? (
          <View>
            <View style={{ width: 72, height: 72, borderRadius: 36, overflow: 'hidden', borderWidth: 3, borderColor: '#FFC431' }}><FoxIcon size={66} round /></View>
            <View style={{ position: 'absolute', right: -6, bottom: -6, width: 32, height: 32, borderRadius: 16, backgroundColor: c.pri, borderWidth: 3, borderColor: c.card, alignItems: 'center', justifyContent: 'center' }}>{Icon.lock('#FFF', 14)}</View>
          </View>
        ) : (
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: c.pri, alignItems: 'center', justifyContent: 'center' }}>
            {Icon.lock('#FFFFFF', 30)}
            <View style={{ position: 'absolute', right: -4, top: -4 }}><Sparkle size={20} /></View>
          </View>
        )}
        <Txt w={800} size={20} center>{title}</Txt>
        <Txt size={14} color={c.ink2} center>{sub}</Txt>
        <Button title={t('unlockPro')} onPress={() => router.push('/pro')} style={{ alignSelf: 'stretch', marginTop: 6 }} />
        <Button kind="ghost" size="md" title={laterLabel} onPress={onLater} />
      </View>
    </View>
  );
}
