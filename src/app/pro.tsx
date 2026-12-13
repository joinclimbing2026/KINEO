import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Fox, Sparkle, Wordmark } from '@/components/Fox';
import { Button, Card, Icon, IconButton, ProPill, Radio, Row, Txt } from '@/components/ui';
import { useT, type Key } from '@/lib/i18n';
import { PLANS, purchase, restore, type PlanId } from '@/lib/purchases';
import { useApp } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function Pro() {
  const { c } = useTheme();
  const t = useT();
  const [plan, setPlan] = useState<PlanId>('year');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const fmt = (n: number) => new Date(Date.now() + n * 864e5).toLocaleDateString(t.lang === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short' });
  const yr = plan === 'year';
  const buy = async () => {
    setBusy(true);
    const res = await purchase(plan);
    setBusy(false);
    if (res.ok) { useApp.getState().buyPro(plan); setDone(true); }
  };

  if (done) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg, padding: 28, justifyContent: 'center', alignItems: 'center', gap: 12 }}>
        <Fox width={220} pose="wave" happy anim />
        <ProPill size={14} />
        <Txt w={900} size={28} center>{t('okT')}</Txt>
        <Txt w={600} size={16} color={c.ink2} center>{t('okS')}</Txt>
        <Txt size={14} color={c.ink2} center>{yr ? t('okTrial', { d: fmt(7) }) : t('okMonth', { d: fmt(30) })}</Txt>
        <Button title={t('okBtn')} onPress={() => router.back()} style={{ alignSelf: 'stretch', marginTop: 14 }} />
      </SafeAreaView>
    );
  }

  const benefit = (icon: React.ReactNode, a: Key, b: Key, first?: boolean) => (
    <Row gap={12} style={{ alignItems: 'flex-start', paddingVertical: 12, borderTopWidth: first ? 0 : 1, borderTopColor: c.line }}>
      <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: c.pri, alignItems: 'center', justifyContent: 'center' }}>{icon}</View>
      <View style={{ flex: 1 }}><Txt w={700}>{t(a)}</Txt><Txt size={13} color={c.ink2}>{t(b)}</Txt></View>
    </Row>
  );
  const planCard = (id: PlanId) => {
    const on = plan === id;
    const y = id === 'year';
    return (
      <Pressable key={id} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => setPlan(id)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingHorizontal: 14, borderRadius: 16, borderWidth: 2, borderColor: on ? c.pri : c.line, backgroundColor: c.card, marginTop: y ? 8 : 0 }}>
        <Radio on={on} />
        <View style={{ flex: 1 }}>
          <Row gap={8}><Txt w={800} size={17}>{t(y ? 'yearly' : 'monthly')}</Txt>{y ? <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: c.card2 }}><Txt w={700} size={11}>{t('trial7')}</Txt></View> : null}</Row>
          <Txt size={13} color={c.ink2}>{t(y ? 'ySub' : 'mSub')}</Txt>
        </View>
        <View style={{ alignItems: 'flex-end' }}><Txt brand w={800} size={20}>{PLANS[id].price}</Txt><Txt size={12} color={c.ink2}>{t(y ? 'perYear' : 'perMonth')}</Txt></View>
        {y ? <View style={{ position: 'absolute', top: -11, right: 14, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: '#FFC431' }}><Txt w={900} size={11} color="#083A77">{t('save33')}</Txt></View> : null}
      </Pressable>
    );
  };
  const tl: [string, string, string][] = [[t('tlToday'), t('tl1'), c.pri], [fmt(5), t('tl2'), c.card2], [fmt(7), t('tl3'), '#FFC431']];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16 }}>
        <View style={{ alignItems: 'center', paddingTop: 20, paddingBottom: 14 }}>
          <IconButton label={t('close')} onPress={() => router.back()} style={{ position: 'absolute', right: 0, top: 4, backgroundColor: c.card2 }}>{Icon.close(c.ink)}</IconButton>
          <Fox width={156} pose="wave" happy anim />
          <Row gap={10} style={{ marginTop: 6 }}><Wordmark size={40} color={c.brand} /><ProPill size={15} /></Row>
          <Txt w={600} color={c.ink2}>{t('proTag')}</Txt>
        </View>
        <Card style={{ paddingVertical: 4 }}>
          {benefit(Icon.bubble('#FFF'), 'proB1', 'proB1s', true)}
          {benefit(<Svg width={20} height={20} viewBox="0 0 24 24"><Path d="M5 20 V12 M10 20 V6 M15 20 V10 M20 20 V4" stroke="#FFF" strokeWidth={2.6} strokeLinecap="round" /></Svg>, 'proB2', 'proB2s')}
          {benefit(<Sparkle size={20} />, 'proB3', 'proB3s')}
        </Card>
        <Txt w={800} style={{ marginTop: 20, marginBottom: 12 }}>{t('choosePlan')}</Txt>
        <View style={{ gap: 12 }}>{planCard('year')}{planCard('month')}</View>
        {yr ? (
          <Card style={{ marginTop: 18 }}>
            <Txt w={800} style={{ marginBottom: 10 }}>{t('tlTitle')}</Txt>
            {tl.map(([d, txt, col], i) => (
              <Row key={i} gap={12} style={{ alignItems: 'stretch' }}>
                <View style={{ alignItems: 'center', width: 22 }}>
                  <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: col, alignItems: 'center', justifyContent: 'center' }}>{i === 0 ? Icon.check('#FFF', 12) : <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: i === 1 ? c.ink2 : '#083A77' }} />}</View>
                  {i < 2 ? <View style={{ flex: 1, width: 2, backgroundColor: c.line, minHeight: 14 }} /> : null}
                </View>
                <View style={{ flex: 1, paddingBottom: 12 }}><Txt w={700} size={14}>{d}</Txt><Txt size={13} color={c.ink2}>{txt}</Txt></View>
              </Row>
            ))}
          </Card>
        ) : null}
        <Txt size={11} color={c.ink2} center style={{ marginTop: 16 }}>{t('legal')}</Txt>
        <Row gap={16} style={{ justifyContent: 'center', marginTop: 8 }}>
          <Pressable onPress={async () => { await restore(); useApp.getState().showToast(t('restoreNone')); }}><Txt w={700} size={13} color={c.link}>{t('restore')}</Txt></Pressable>
          <Pressable onPress={() => useApp.getState().showToast(t('linkToast'))}><Txt w={600} size={13} color={c.ink2} style={{ textDecorationLine: 'underline' }}>{t('terms')}</Txt></Pressable>
          <Pressable onPress={() => useApp.getState().showToast(t('linkToast'))}><Txt w={600} size={13} color={c.ink2} style={{ textDecorationLine: 'underline' }}>{t('privacy')}</Txt></Pressable>
        </Row>
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 6, borderTopWidth: 1, borderTopColor: c.line, gap: 8 }}>
        <Button title={busy ? t('busy') : t(yr ? 'ctaY' : 'ctaM')} loading={busy} onPress={buy} />
        <Txt size={12} color={c.ink2} center>{t(yr ? 'ctaSubY' : 'ctaSubM')}</Txt>
      </View>
    </SafeAreaView>
  );
}
