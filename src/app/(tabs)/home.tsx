import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '@/components/Avatar';
import { Hold } from '@/components/Holds';
import { PostCard } from '@/components/PostCard';
import { Button, Card, Chip, GradeBadge, Icon, Row, Segmented, Txt } from '@/components/ui';
import { USERS } from '@/lib/data';
import { computeStats, periodRange, weekdayIndex } from '@/lib/stats';
import { FLAGS } from '@/lib/flags';
import { useT } from '@/lib/i18n';
import { gymOf, useApp } from '@/lib/store';
import { refreshFeed } from '@/lib/sync';
import { useTheme } from '@/lib/theme';

export default function Home() {
  const { c } = useTheme();
  const t = useT();
  const [tab, setTab] = useState<'feed' | 'me'>('feed');
  const profile = useApp((s) => s.profile);
  const gyms = useApp((s) => s.gyms);
  const home = gymOf(gyms, profile.homeGymId);
  const hasPosts = useApp((s) => s.posts.length > 0);
  const [refreshing, setRefreshing] = useState(false);
  const [feedErr, setFeedErr] = useState(false);
  const reload = useCallback(async () => {
    setRefreshing(true);
    let ok = false;
    try { ok = await refreshFeed(); } catch { ok = false; }
    setFeedErr(!ok);
    setRefreshing(false);
  }, []);
  useEffect(() => { if (!hasPosts) reload(); }, []); // first load only when the cache is empty
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: 8, paddingBottom: 130, gap: 16 }} refreshControl={<RefreshControl refreshing={refreshing && hasPosts} onRefresh={reload} />}>
        <Row gap={12} style={{ paddingHorizontal: 20 }}>
          <Pressable onPress={() => router.push('/(tabs)/profile')} style={{ width: 52, height: 52, borderRadius: 26, overflow: 'hidden', backgroundColor: c.sun }}>
            <Avatar cfg={profile.avatar} crop="bust" size={52} />
          </Pressable>
          <View style={{ flex: 1, gap: 4, alignItems: 'flex-start' }}>
            <Pressable accessibilityRole="button" accessibilityLabel={t('switchSport')} disabled={!FLAGS.sportSwitch} onPress={() => router.push('/sport-switch')}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 28, paddingLeft: 8, paddingRight: 10, borderRadius: 999, backgroundColor: c.card2 }}>
              <Hold i={0} color="#FFC431" size={18} /><Txt w={800} size={13} color={c.brand}>{t('climb')}</Txt>{FLAGS.sportSwitch ? Icon.chevronDown(c.brand) : null}
            </Pressable>
            <Txt w={800} size={22} numberOfLines={1}>{profile.nickname || 'Kineo'}</Txt>
          </View>
          <Pressable onPress={() => router.push('/home-gym')} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingHorizontal: 12, borderRadius: 999, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, maxWidth: 150 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.sun }} />
            <Txt w={600} size={13} numberOfLines={1}>{home.name}</Txt>
          </Pressable>
        </Row>
        <View style={{ paddingHorizontal: 20 }}>
          <Segmented value={tab} onChange={setTab} options={[{ k: 'feed', label: t('tabCommunity') }, { k: 'me', label: t('tabMe') }]} />
        </View>
        {tab === 'feed' ? <Community loading={refreshing} error={feedErr} onRetry={reload} /> : <Me />}
      </ScrollView>
    </SafeAreaView>
  );
}

function Community({ loading, error, onRetry }: { loading: boolean; error: boolean; onRetry: () => void }) {
  const { c } = useTheme();
  const t = useT();
  const posts = useApp((s) => s.posts);
  const gyms = useApp((s) => s.gyms);
  const authors = useApp((s) => s.authors);
  const blocked = useApp((s) => s.blocked);
  const reported = useApp((s) => s.reported);
  const [gym, setGym] = useState('all');
  const list = posts.filter((p) => !blocked.includes(p.userId) && !reported.includes(p.id) && (gym === 'all' || p.gymId === gym)).sort((a, b) => b.createdAt - a.createdAt);
  return (
    <View style={{ gap: 14 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingHorizontal: 20 }}>
        <Chip label={t('allGyms')} on={gym === 'all'} onPress={() => setGym('all')} />
        {gyms.map((g) => <Chip key={g.id} label={g.name} on={gym === g.id} onPress={() => setGym(g.id)} />)}
      </ScrollView>
      <View style={{ gap: 14, paddingHorizontal: 16 }}>
        {error ? (
          <Card style={{ alignItems: 'center', gap: 8 }}>
            <Txt color={c.ink2} center>{t('syncErr')}</Txt>
            <Button title={t('feedRetry')} kind="secondary" size="sm" onPress={onRetry} />
          </Card>
        ) : null}
        {loading && list.length === 0 && !error ? (
          <View style={{ alignItems: 'center', gap: 8, padding: 30 }}><ActivityIndicator color={c.brand} /><Txt color={c.ink2}>{t('feedLoading')}</Txt></View>
        ) : null}
        {!loading && !error && list.length === 0 ? (
          <View style={{ alignItems: 'center', gap: 6, padding: 30 }}><Txt w={800} size={18} center>{t('feedEmptyT')}</Txt><Txt color={c.ink2} center>{t('feedEmptyS')}</Txt></View>
        ) : null}
        {list.map((p) => <PostCard key={p.id} route={p} gym={gymOf(gyms, p.gymId)} name={(authors[p.userId] ?? USERS[p.userId])?.name ?? '?'} av={(authors[p.userId] ?? USERS[p.userId])?.av} userId={p.userId} comments={p.comments} />)}
      </View>
    </View>
  );
}

function Me() {
  const { c } = useTheme();
  const t = useT();
  const routes = useApp((s) => s.routes);
  const gyms = useApp((s) => s.gyms);
  const profile = useApp((s) => s.profile);
  const updateRoute = useApp((s) => s.updateRoute);
  const [filter, setFilter] = useState<'all' | 'pub' | 'priv'>('all');
  const projects = routes.filter((r) => r.status === 'project');
  const posts = routes.filter((r) => r.status !== 'project');
  const shown = posts.filter((r) => filter === 'all' || (filter === 'pub' ? r.shared : !r.shared));

  // Week (Mon..Sun, device timezone): real counts from my routes.
  const week = useMemo(() => {
    const [ws, we] = periodRange('week');
    const inW = routes.filter((r) => r.createdAt >= ws && r.createdAt < we);
    const base = [0, 0, 0, 0, 0, 0, 0];
    inW.forEach((r) => { base[weekdayIndex(r.createdAt)] += 1; });
    const today = weekdayIndex(Date.now());
    const st = computeStats(routes, 'week');
    return { base, today, total: inW.length, sent: st.tops, days: st.days, max: Math.max(...base, 1) };
  }, [routes]);
  const days = t.lang === 'th' ? ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  if (routes.length === 0) {
    return (
      <View style={{ alignItems: 'center', gap: 10, padding: 30 }}>
        <View style={{ width: 115, height: 115, borderRadius: 58, overflow: 'hidden', backgroundColor: c.card2 }}><Avatar cfg={profile.avatar} pose="empty" crop="bust" size={115} /></View>
        <Txt w={800} size={22} center>{t('emptyT')}</Txt>
        <Txt color={c.ink2} center>{t('emptyS')}</Txt>
        <Button title={t('logRoute')} onPress={() => router.push('/log')} style={{ paddingHorizontal: 30 }} />
      </View>
    );
  }
  return (
    <View style={{ gap: 16 }}>
      <Card onPress={() => router.push('/(tabs)/profile')} style={{ marginHorizontal: 20, flexDirection: 'row', alignItems: 'flex-end', gap: 14 }}>
        <View style={{ flex: 1 }}>
          <Txt w={600} size={13} color={c.ink2}>{t('thisWeek')}</Txt>
          <Row gap={6} style={{ alignItems: 'baseline' }}><Txt brand w={800} size={34} style={{ lineHeight: 40 }}>{week.total}</Txt><Txt w={700} color={c.ink2}>{t('routes')}</Txt></Row>
          <Txt size={13} color={c.ink2}>{t('wkSub', { s: week.sent, d: week.days })}</Txt>
        </View>
        <Row gap={7} style={{ alignItems: 'flex-end' }}>
          {week.base.map((n, i) => (
            <View key={i} style={{ alignItems: 'center', gap: 6 }}>
              <View style={{ width: 14, height: n ? 10 + Math.round((n / week.max) * 40) : 4, borderRadius: 5, backgroundColor: i === week.today ? c.sun : n ? c.pri : c.card2 }} />
              <Txt w={i === week.today ? 800 : 500} size={11} color={i === week.today ? c.ink : c.ink2}>{days[i]}</Txt>
            </View>
          ))}
        </Row>
      </Card>
      {projects.length > 0 ? (
        <Card style={{ marginHorizontal: 20, padding: 0, overflow: 'hidden' }}>
          <Row style={{ justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 }}><Txt w={700} size={16}>{t('keepGoing')}</Txt><Txt w={600} size={13} color={c.ink2}>{projects.length}</Txt></Row>
          {projects.map((r) => (
            <Row key={r.id} gap={12} style={{ paddingVertical: 10, paddingLeft: 16, paddingRight: 12, borderTopWidth: 1, borderTopColor: c.line }}>
              <Pressable onPress={() => router.push({ pathname: '/route/[id]', params: { id: r.id } })} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <GradeBadge route={r} gym={gymOf(gyms, r.gymId)} size={42} />
                <View style={{ flex: 1 }}>
                  <Txt w={600} numberOfLines={1}>{r.styles.join(' · ')}</Txt>
                  <Txt size={12} color={c.ink2}>{FLAGS.clips ? t('attemptsN', { n: r.attempts, c: r.clips }) : t('attemptsOnly', { n: r.attempts })}</Txt>
                </View>
              </Pressable>
              <Pressable accessibilityLabel={t('plusOne')} onPress={() => { updateRoute(r.id, { attempts: r.attempts + 1 }); useApp.getState().showToast(t('plusToast')); }}
                style={{ height: 38, minWidth: 52, paddingHorizontal: 14, borderRadius: 999, backgroundColor: c.card2, alignItems: 'center', justifyContent: 'center' }}>
                <Txt brand w={800} size={14}>+1</Txt>
              </Pressable>
            </Row>
          ))}
        </Card>
      ) : null}
      <Txt w={700} size={19} style={{ paddingHorizontal: 20, marginTop: 4 }}>{t('myPosts')}</Txt>
      <Row gap={6} style={{ paddingHorizontal: 20 }}>
        <Chip label={`${t('fAll')} ${posts.length}`} on={filter === 'all'} onPress={() => setFilter('all')} />
        <Chip label={`${t('fShared')} ${posts.filter((r) => r.shared).length}`} on={filter === 'pub'} onPress={() => setFilter('pub')} />
        <Chip label={`${t('fPrivate')} ${posts.filter((r) => !r.shared).length}`} on={filter === 'priv'} onPress={() => setFilter('priv')} />
      </Row>
      <View style={{ gap: 14, paddingHorizontal: 16 }}>
        {shown.length === 0 ? <View style={{ padding: 26, borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.line }}><Txt center color={c.ink2}>{t('nothingHere')}</Txt></View> : null}
        {shown.map((r) => (
          <PostCard key={r.id} route={r} gym={gymOf(gyms, r.gymId)} name={profile.nickname} av={profile.avatar} mine
            onPublish={() => {
              const st = useApp.getState();
              const go = async (makePublic: boolean) => { if (await st.shareRoute(r.id, makePublic)) st.showToast(t('sharedToast')); };
              if (st.settings.pub) void go(false);
              else Alert.alert(t('shareDlgT'), t('shareDlgS'), [{ text: t('cancel'), style: 'cancel' }, { text: t('shareDlgOk'), onPress: () => void go(true) }]);
            }} />
        ))}
      </View>
    </View>
  );
}
