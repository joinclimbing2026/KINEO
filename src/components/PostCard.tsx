import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Avatar, type AvatarCfg } from './Avatar';
import { Sparkle } from './Fox';
import { PostMenu } from './PostMenu';
import { Card, Icon, Row, StatusPill, TagFill, Txt, gradeInfo } from './ui';
import { USERS, type Gym, type Route } from '@/lib/data';
import { timeAgo, useT } from '@/lib/i18n';
import { FLAGS } from '@/lib/flags';
import { useApp } from '@/lib/store';
import { fontFamily, useTheme } from '@/lib/theme';

type Props = {
  route: Route; gym: Gym; name: string; av: AvatarCfg; mine?: boolean; userId?: string;
  comments?: { userId: string; text: string }[]; onPublish?: () => void;
};

/** Feed card used by Community and Me. Private own posts get a lock pill + "Share to feed". */
export function PostCard({ route, gym, name, av, mine, userId, comments = [], onPublish }: Props) {
  const { c } = useTheme();
  const t = useT();
  const cheered = useApp((s) => !!s.cheered[route.id]);
  const toggleCheer = useApp((s) => s.toggleCheer);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [list, setList] = useState(comments);
  const g = gradeInfo(route, gym, t.lang);
  const isPrivate = mine && !route.shared;
  const openRoute = () => router.push({ pathname: '/route/[id]', params: { id: route.id } });
  return (
    <Card style={{ gap: 12, padding: 14 }}>
      <Row gap={10}>
        <View style={{ width: 46, height: 46, borderRadius: 23, overflow: 'hidden', backgroundColor: c.card2 }}><Avatar cfg={av} crop="bust" size={46} /></View>
        <View style={{ flex: 1 }}>
          <Txt w={700} size={16}>{name}</Txt>
          <Txt size={13} color={c.ink2}>{gym.name} · {timeAgo(t.lang, route.createdAt)}</Txt>
        </View>
        {FLAGS.moderation && !mine && userId ? <PostMenu postId={route.id} userId={userId} userName={name} /> : null}
      </Row>
      <Pressable onPress={mine ? openRoute : undefined}>
        <Row gap={8} wrap>
          <TagFill colors={g.colors} style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 }}><Txt w={700} size={15} color={g.ink}>{g.pill}</Txt></TagFill>
          <StatusPill status={route.status} />
          {isPrivate ? <Row gap={5} style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: c.card2 }}>{Icon.lock(c.ink2, 12)}<Txt w={600} size={13} color={c.ink2}>{t('private')}</Txt></Row> : null}
          <Txt size={14} color={c.ink2}>{route.styles.join(' · ')}</Txt>
        </Row>
      </Pressable>
      {route.note ? <Txt size={15}>{route.note}</Txt> : null}
      {FLAGS.clips && route.clips > 0 ? (
        <Pressable onPress={mine ? openRoute : undefined} style={{ height: 190, borderRadius: 12, backgroundColor: c.card2, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: 'rgba(11,27,51,0.7)', alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 0, height: 0, borderLeftWidth: 18, borderTopWidth: 11, borderBottomWidth: 11, borderLeftColor: '#F6F9FD', borderTopColor: 'transparent', borderBottomColor: 'transparent', marginLeft: 5 }} />
          </View>
          <Txt size={12} color={c.ink2} style={{ position: 'absolute', left: 12, bottom: 10 }}>{t('clip')} {route.attempts}</Txt>
        </Pressable>
      ) : null}
      {isPrivate ? (
        <Pressable onPress={onPublish} style={{ alignSelf: 'flex-start', height: 44, paddingHorizontal: 16, borderRadius: 10, backgroundColor: c.pri, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {Icon.share('#FFFFFF')}<Txt w={700} size={14} color="#FFFFFF">{t('shareToFeed')}</Txt>
        </Pressable>
      ) : (
        <Row gap={8}>
          <Pressable disabled={mine} onPress={() => toggleCheer(route.id)} style={{ height: 44, paddingHorizontal: 14, borderRadius: 10, backgroundColor: cheered ? c.sun : c.card2, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Sparkle size={18} /><Txt w={600} size={14} color={cheered ? '#0B1B33' : c.ink}>{t(cheered ? 'cheered' : 'cheer')} {(route.cheers ?? 0) + (cheered ? 1 : 0)}</Txt>
          </Pressable>
          {FLAGS.comments ? <Pressable onPress={() => (mine ? openRoute() : setOpen(!open))} style={{ height: 44, paddingHorizontal: 14, borderRadius: 10, backgroundColor: c.card2, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {Icon.bubble(c.ink)}<Txt w={600} size={14}>{t('beta')} {list.length}</Txt>
          </Pressable> : null}
        </Row>
      )}
      {FLAGS.comments && open ? (
        <View style={{ gap: 10 }}>
          {list.map((cm, i) => {
            const u = cm.userId === 'me' ? null : USERS[cm.userId];
            return (
              <Row key={i} gap={8} style={{ alignItems: 'flex-start' }}>
                <View style={{ width: 34, height: 34, borderRadius: 17, overflow: 'hidden', backgroundColor: c.card2 }}><Avatar cfg={u?.av ?? useApp.getState().profile.avatar} crop="bust" size={34} /></View>
                <View style={{ flex: 1, padding: 10, borderRadius: 10, backgroundColor: c.card2 }}><Txt size={14}><Txt w={700} size={13}>{u?.name ?? useApp.getState().profile.nickname} </Txt>{cm.text}</Txt></View>
              </Row>
            );
          })}
          <Row gap={8}>
            <TextInput value={draft} onChangeText={setDraft} placeholder={t.lang === 'th' ? 'แชร์ beta หน่อย' : 'Share some beta'} placeholderTextColor={c.ink2}
              style={{ flex: 1, height: 44, borderRadius: 10, backgroundColor: c.card2, paddingHorizontal: 14, color: c.ink, fontFamily: fontFamily(500, t.lang) }} />
            <Pressable onPress={() => { if (draft.trim()) { setList([...list, { userId: 'me', text: draft.trim() }]); setDraft(''); } }} style={{ height: 44, paddingHorizontal: 16, borderRadius: 10, backgroundColor: c.ink, justifyContent: 'center' }}>
              {Icon.send(c.bg)}
            </Pressable>
          </Row>
        </View>
      ) : null}
    </Card>
  );
}
