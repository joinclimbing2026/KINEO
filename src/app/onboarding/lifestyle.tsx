import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Chip, ErrorText, Label, OptionCard, Row, Screen, StepHeader, Txt } from '@/components/ui';
import { useT, type Key } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { useTheme } from '@/lib/theme';

const ACTS = ['desk', 'mix', 'active'];
const FREQ = ['0', '12', '34', '5'];
const GOALS = ['strong', 'skill', 'weight', 'stress', 'habit', 'friends'];

export default function Lifestyle() {
  const { c } = useTheme();
  const t = useT();
  const p = useApp((s) => s.profile);
  const setProfile = useApp((s) => s.setProfile);
  const [err, setErr] = useState<string | null>(null);
  const next = () => { if (!p.lifeAct || !p.lifeFreq) return setErr(t('errLife')); router.push('/onboarding/health'); };
  return (
    <Screen scroll header={<StepHeader step={3} />} footer={<><ErrorText>{err}</ErrorText><Button title={t('next')} onPress={next} /></>}>
      <View><Txt w={800} size={26}>{t('lifeT')}</Txt><Txt size={14} color={c.ink2}>{t('lifeS')}</Txt></View>
      <Label>{t('actL')}</Label>
      {ACTS.map((a) => <OptionCard key={a} title={t(`act_${a}` as Key)} desc={t(`act_${a}_d` as Key)} on={p.lifeAct === a} onPress={() => { setProfile({ lifeAct: a }); setErr(null); }} />)}
      <Label>{t('freqL')}</Label>
      <Row gap={8} wrap>{FREQ.map((f) => <Chip key={f} label={t(`freq_${f}` as Key)} on={p.lifeFreq === f} onPress={() => { setProfile({ lifeFreq: f }); setErr(null); }} />)}</Row>
      <Label hint={t('goalH')}>{t('goalL')}</Label>
      <Row gap={8} wrap>
        {GOALS.map((g) => {
          const on = p.lifeGoals.includes(g);
          return <Chip key={g} label={t(`goal_${g}` as Key)} on={on} onPress={() => setProfile({ lifeGoals: on ? p.lifeGoals.filter((x) => x !== g) : [...p.lifeGoals, g] })} />;
        })}
      </Row>
    </Screen>
  );
}
