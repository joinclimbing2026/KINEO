import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Button, Card, GradeBadge, Row, Screen, StatusPill, TopBar, Txt, gradeInfo } from '@/components/ui';
import { HOLD } from '@/lib/theme';
import { timeAgo, useT, type Key } from '@/lib/i18n';
import { gymOf, useApp } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function RouteDetail() {
  const { c } = useTheme();
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = useApp((s) => s.routes.find((x) => x.id === id));
  const gyms = useApp((s) => s.gyms);
  const profile = useApp((s) => s.profile);
  const updateRoute = useApp((s) => s.updateRoute);
  if (!r) return <Screen header={<TopBar />}><Txt>Not found</Txt></Screen>;
  const gym = gymOf(gyms, r.gymId);
  const g = gradeInfo(r, gym, t.lang);
  return (
    <Screen scroll header={<TopBar title={t('routeT')} />}
      footer={r.status === 'project' ? (
        <Row gap={10}>
          <Button kind="secondary" title={t('plusOne')} style={{ flex: 1 }} onPress={() => { updateRoute(r.id, { attempts: r.attempts + 1 }); useApp.getState().showToast(t('plusToast')); }} />
          <Button title={t('markSent')} style={{ flex: 1, backgroundColor: c.sun }} onPress={() => { updateRoute(r.id, { status: 'sent', attempts: r.attempts + 1, createdAt: Date.now() }); router.replace({ pathname: '/celebrate', params: { id: r.id } }); }} />
        </Row>
      ) : undefined}>
      <Row gap={16}>
        <GradeBadge route={r} gym={gym} size={76} />
        <View style={{ flex: 1, gap: 4 }}>
          <StatusPill status={r.status} />
          <Txt w={800} size={22}>{r.styles.join(' · ')}</Txt>
          <Txt size={13} color={c.ink2}>{gym.name} · {timeAgo(t.lang, r.createdAt)}</Txt>
        </View>
      </Row>
      <Row gap={8}>
        <View style={{ width: 30, height: 30, borderRadius: 15, overflow: 'hidden', backgroundColor: c.card2 }}><Avatar cfg={profile.avatar} crop="bust" size={30} /></View>
        <Txt w={600}>{profile.nickname}</Txt>
      </Row>
      <Row gap={10}>
        {[[t('attempts'), String(r.attempts)], [t('holdColor'), t(`hold_${r.hold}` as Key)], [t('grade'), g.pill]].map(([k, v]) => (
          <Card key={k} style={{ flex: 1, padding: 12 }}>
            <Txt size={12} color={c.ink2}>{k}</Txt>
            <Row gap={6}>{k === t('holdColor') ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: HOLD[r.hold] }} /> : null}<Txt w={800} size={18}>{v}</Txt></Row>
          </Card>
        ))}
      </Row>
      {r.holdTypes.length ? <Txt color={c.ink2}>{r.holdTypes.join(' · ')}</Txt> : null}
      {r.note ? <Card><Txt>{r.note}</Txt></Card> : null}
    </Screen>
  );
}
