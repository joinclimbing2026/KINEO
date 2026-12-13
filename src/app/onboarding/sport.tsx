import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { FoxClimb } from '@/components/Fox';
import { Button, ErrorText, Icon, Screen, StepHeader, Txt } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

export default function SportStep() {
  const { c } = useTheme();
  const t = useT();
  const [on, setOn] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  return (
    <Screen scroll header={<StepHeader step={5} />} footer={<><ErrorText>{err}</ErrorText><Button title={t('letsGo')} onPress={() => (on ? router.push('/onboarding/intro') : setErr(t('errSport')))} /></>}>
      <View><Txt w={800} size={26}>{t('sportT')}</Txt><Txt size={14} color={c.ink2}>{t('sportS')}</Txt></View>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => { setOn(!on); setErr(null); }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 16, borderWidth: 2, borderColor: on ? c.pri : c.line, backgroundColor: c.card }}>
        <View style={{ width: 76, height: 76, borderRadius: 14, backgroundColor: c.card2, alignItems: 'center', justifyContent: 'center' }}><FoxClimb width={56} edge={c.card2} /></View>
        <View style={{ flex: 1 }}><Txt w={800} size={20}>{t('climb')}</Txt><Txt size={13} color={c.ink2}>{t('climbD')}</Txt></View>
        <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: on ? c.pri : c.line, backgroundColor: on ? c.pri : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{on ? Icon.check('#FFF') : null}</View>
      </Pressable>
    </Screen>
  );
}
