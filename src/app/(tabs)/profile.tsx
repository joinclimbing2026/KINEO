import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '@/components/Avatar';
import { LockOverlay } from '@/components/LockCard';
import { Button, Card, Icon, ProPill, Row, Segmented, Txt } from '@/components/ui';
import { STYLE_GROUPS } from '@/lib/data';
import { FLAGS } from '@/lib/flags';
import { useT, type Key } from '@/lib/i18n';
import { gymOf, useApp } from '@/lib/store';
import { useTheme } from '@/lib/theme';

type Period = 'week' | 'month' | 'year' | 'all';
const SAMPLE: Record<Period, { tops: number; flash: number; days: number; best: string; d: [string, string, string] }> = {
  week: { tops: 9, flash: 2, days: 2, best: 'V5', d: ['+3', '=', '='] },
  month: { tops: 31, flash: 7, days: 9, best: 'V6', d: ['+8', '+2', '+2'] },
  year: { tops: 214, flash: 48, days: 61, best: 'V7', d: ['+64', '+12', '+15'] },
  all: { tops: 302, flash: 69, days: 88, best: 'V7', d: ['', '', ''] },
};

export default function Profile() {
  const { c } = useTheme();
  const t = useT();
  const profile = useApp((s) => s.profile);
  const gyms = useApp((s) => s.gyms);
  const routes = useApp((s) => s.routes);
  const isPro = useApp((s) => s.isPro);
  const [period, setPeriod] = useState<Period>('week');
  const locked = FLAGS.pro && period !== 'week' && !isPro;
  const S = SAMPLE[period];
  const counts: Record<string, number> = {};
  routes.forEach((r) => r.styles.forEach((s) => { counts[s] = (counts[s] ?? 0) + 1; }));
  const max = Math.max(1, ...Object.values(counts));
  const lockIcon = (k: Period) => (k !== 'week' && !isPro ? Icon.lock(period === k ? c.bg : c.ink, 12) : undefined);
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 130, gap: 16 }} scrollEnabled={!locked}>
        <Row gap={14} style={{ padding: 18, borderRadius: 16, backgroundColor: c.card2 }}>
          <View style={{ width: 76, height: 76, borderRadius: 38, overflow: 'hidden', backgroundColor: c.card, borderWidth: 4, borderColor: c.card }}><Avatar cfg={profile.avatar} crop="bust" size={68} /></View>
          <View style={{ flex: 1, gap: 6 }}>
            <Row gap={8}><Txt w={800} size={26} numberOfLines={1} style={{ flexShrink: 1 }}>{profile.nickname || 'Kineo'}</Txt>{FLAGS.pro && isPro ? <ProPill /> : null}</Row>
            <Txt size={13} color={c.ink2}>{gymOf(gyms, profile.homeGymId).name}</Txt>
            <Row gap={8}>
              <Button size="sm" title={t('editAvatar')} onPress={() => router.push('/edit-avatar')} />
              <Button size="sm" kind="secondary" title={t('settings')} onPress={() => router.push('/settings')} />
            </Row>
          </View>
        </Row>
        {FLAGS.pro ? <Segmented value={period} onChange={setPeriod} options={(['week', 'month', 'year', 'all'] as Period[]).map((k) => ({ k, label: t(k), icon: lockIcon(k) }))} /> : null}
        <View style={{ minHeight: 520 }}>
          <View style={{ gap: 16 }}>
            <Row gap={10} wrap>
              {([['sTops', S.tops, S.d[0], c.pri], ['sFlash', S.flash, S.d[1], c.sun], ['sDays', S.days, S.d[2], c.pri], ['sBest', S.best, 'Overhang', '#C8920E']] as [Key, number | string, string, string][]).map(([k, v, d, col]) => (
                <Card key={k} style={{ width: '48%', flexGrow: 1, padding: 14, gap: 2 }}>
                  <Row gap={6}><View style={{ width: 10, height: 10, borderRadius: 4, backgroundColor: col }} /><Txt size={13} color={c.ink2}>{t(k)}</Txt></Row>
                  <Txt brand w={800} size={34} style={{ lineHeight: 42 }}>{v}</Txt>
                  {d ? <Txt size={12} color={c.ink2}>{d} {k === 'sBest' ? '' : t('vsLast')}</Txt> : null}
                </Card>
              ))}
            </Row>
            <Card style={{ gap: 12 }}>
              <Txt w={700} size={18}>{t('yourStyle')}</Txt>
              {STYLE_GROUPS.map(([g, items]) => (
                <View key={g} style={{ gap: 6 }}>
                  <Txt w={600} size={12} color={c.ink2}>{t(g as Key)}</Txt>
                  {items.map((s) => (
                    <Row key={s} gap={8}>
                      <Txt size={13} style={{ width: 96 }}>{s}</Txt>
                      <View style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: c.card2 }}>
                        <View style={{ width: `${((counts[s] ?? 0) / max) * 100}%`, height: 10, borderRadius: 5, backgroundColor: g === 'movement' ? c.sun : c.pri }} />
                      </View>
                      <Txt brand w={700} size={13} style={{ width: 18, textAlign: 'right' }}>{counts[s] ?? 0}</Txt>
                    </Row>
                  ))}
                </View>
              ))}
            </Card>
          </View>
          {locked ? (
            <LockOverlay title={t(period === 'month' ? 'lockMonth' : period === 'year' ? 'lockYear' : 'lockAll')} sub={t('lockSub')} laterLabel={t('stickWeek')} onLater={() => setPeriod('week')} />
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
