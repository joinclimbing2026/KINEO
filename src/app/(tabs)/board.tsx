import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '@/components/Avatar';
import { Chip, Row, Txt } from '@/components/ui';
import { USERS } from '@/lib/data';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function Board() {
  const { c } = useTheme();
  const t = useT();
  const gyms = useApp((s) => s.gyms);
  const profile = useApp((s) => s.profile);
  const hide = useApp((s) => s.settings.hideBoard);
  const [gym, setGym] = useState(profile.homeGymId);
  const me = { id: 'me', name: profile.nickname || t('you'), av: profile.avatar, points: 310, tops: 22, max: 'V6' };
  const pool = [...Object.values(USERS).filter((u) => gym === 'all' || u.gymId === gym), ...(hide ? [] : [me])]
    .sort((a, b) => b.points - a.points);
  const [p1, p2, p3] = pool;
  const left = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate() - new Date().getDate();
  const podium = (u: typeof pool[number] | undefined, rank: number, h: number, bg: string) => u ? (
    <View style={{ flex: 1, alignItems: 'center', gap: 4 }}>
      <Avatar cfg={u.av} pose={rank === 1 ? 'champ' : 'happy'} size={rank === 1 ? 86 : 70} />
      <Txt w={700} size={14} numberOfLines={1}>{u.name}</Txt>
      <Txt size={12} color={c.ink2}>{u.points} {t('pts')}</Txt>
      <View style={{ width: '100%', height: h, borderRadius: 10, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><Txt brand w={900} size={28} color="#0B1B33">{rank}</Txt></View>
    </View>
  ) : <View style={{ flex: 1 }} />;
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 130, gap: 14 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View><Txt w={800} size={24}>{t('boardT')}</Txt><Txt size={13} color={c.ink2}>{gyms.find((g) => g.id === gym)?.name ?? t('allGyms')}</Txt></View>
          <View style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: c.card2 }}><Txt w={600} size={12}>{t('daysLeft', { n: left })}</Txt></View>
        </Row>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          <Chip label={t('allGyms')} on={gym === 'all'} onPress={() => setGym('all')} />
          {gyms.map((g) => <Chip key={g.id} label={g.name} on={gym === g.id} onPress={() => setGym(g.id)} />)}
        </ScrollView>
        <Row gap={10} style={{ alignItems: 'flex-end', marginTop: 8 }}>
          {podium(p2, 2, 70, '#CFE3FA')}{podium(p1, 1, 100, '#FFE08A')}{podium(p3, 3, 54, '#E8EEF6')}
        </Row>
        {pool.slice(3).map((u, i) => (
          <Row key={u.id} gap={12} style={{ padding: 12, borderRadius: 12, backgroundColor: u.id === 'me' ? '#3A3110' : c.card, borderWidth: 1, borderColor: c.line }}>
            <Txt brand w={800} size={16} style={{ width: 22 }}>{i + 4}</Txt>
            <View style={{ width: 40, height: 40, borderRadius: 20, overflow: 'hidden', backgroundColor: c.card2 }}><Avatar cfg={u.av} crop="bust" size={40} /></View>
            <View style={{ flex: 1 }}><Txt w={700}>{u.name}{u.id === 'me' ? ` (${t('you')})` : ''}</Txt><Txt size={12} color={c.ink2}>{t('tops')} {u.tops} · {t('best')} {u.max}</Txt></View>
            <Txt brand w={800} size={16}>{u.points}</Txt>
          </Row>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
