import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Alert, Linking, Platform, Pressable, View } from 'react-native';
import { FoxIcon } from '@/components/Fox';
import { Button, Card, Icon, ProPill, Row, Screen, Segmented, Toggle, TopBar, Txt } from '@/components/ui';
import { deleteAccount, signOut } from '@/lib/auth';
import { FLAGS, LINKS } from '@/lib/flags';
import { REMOTE } from '@/lib/remote';
import { useT, type Key } from '@/lib/i18n';
import { gymOf, useApp, type Theme } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function Settings() {
  const { c } = useTheme();
  const t = useT();
  const s = useApp();
  const fmt = (n: number) => new Date((s.proSince ?? Date.now()) + n * 864e5).toLocaleDateString(t.lang === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short' });
  const section = (k: Key) => <Txt w={600} size={13} color={c.ink2} style={{ marginTop: 8 }}>{t(k)}</Txt>;
  const row = (label: string, value: React.ReactNode, onPress?: () => void, last?: boolean) => (
    <Pressable onPress={onPress} disabled={!onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: c.line }}>
      <Txt w={500} size={16} style={{ flex: 1 }}>{label}</Txt>
      {typeof value === 'string' ? <Txt size={15} color={c.ink2} numberOfLines={1} style={{ maxWidth: 200 }}>{value}</Txt> : value}
      {onPress ? Icon.chevron(c.ink2) : null}
    </Pressable>
  );
  const p = s.profile;
  const dob = p.dob ? new Date(p.dob + 'T00:00:00').toLocaleDateString(t.lang === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '–';
  const health = p.health === 'yes' ? t('h_saved') : p.health === 'no' ? t('h_none') : p.health === 'skip' ? t('h_notShared') : '–';
  const confirmDelete = () => {
    const doIt = async () => {
      const res = await deleteAccount();
      if (!res.ok) { s.showToast(t(res.error === 'reauth_required' ? 'reauth' : 'deleteFail')); return; }
      await signOut(); s.resetAll(); s.showToast(t('deleted')); router.replace('/login');
    };
    if (Platform.OS === 'web') return doIt();
    Alert.alert(t('deleteAcct'), t('deleteAcctAsk'), [{ text: t('cancel'), style: 'cancel' }, { text: t('delete'), style: 'destructive', onPress: doIt }]);
  };
  return (
    <Screen scroll header={<TopBar title={t('settings')} />}>
      {FLAGS.pro ? section('membership') : null}
      {!FLAGS.pro ? null : s.isPro ? (
        <Card style={{ gap: 12 }}>
          <Row gap={12}>
            <FoxIcon size={46} />
            <View style={{ flex: 1 }}>
              <Row gap={8}><Txt w={800} size={16}>Kineo Pro</Txt><ProPill size={10} /></Row>
              <Txt size={13} color={c.ink2}>{s.proPlan === 'month' ? t('stM', { d: fmt(30) }) : t('stY', { d: fmt(7) })}</Txt>
            </View>
            <Row gap={4} style={{ paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, backgroundColor: c.pri }}>{Icon.check('#FFF', 11)}<Txt w={700} size={11} color="#FFF">{t('active')}</Txt></Row>
          </Row>
          <Row gap={8}>
            <Button size="md" kind="secondary" title={t('manage')} style={{ flex: 1 }} onPress={() => s.showToast(t('manageToast'))} />
            <Button size="md" kind="secondary" title={t('restore')} style={{ flex: 1 }} onPress={() => s.showToast(t('restoreNone'))} />
          </Row>
        </Card>
      ) : (
        <Pressable onPress={() => router.push('/pro')}>
          <LinearGradient colors={['#2265C2', '#083A77']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ borderRadius: 14, overflow: 'hidden', borderWidth: 2, borderColor: 'rgba(255,196,49,0.8)' }}><FoxIcon size={50} /></View>
            <View style={{ flex: 1 }}>
              <Row gap={8}><Txt w={800} size={17} color="#FFF">Kineo Pro</Txt><ProPill size={10} /></Row>
              <Txt size={13} color="rgba(255,255,255,0.88)">{t('promoS')}</Txt>
            </View>
            {Icon.chevron('#FFF')}
          </LinearGradient>
        </Pressable>
      )}
      {section('aboutMe')}
      <Card style={{ padding: 0 }}>
        {row(t('sport'), t('climb'))}
        {row(t('genderL'), p.gender ? t(p.gender === 'm' ? 'gM' : p.gender === 'f' ? 'gF' : 'gX') : '–')}
        {row(t('dob'), dob)}
        {row(t('lifestyle'), p.lifeAct ? t(`act_${p.lifeAct}` as Key) + (p.lifeFreq ? ' · ' + t(`freq_${p.lifeFreq}` as Key) : '') : '–')}
        {row(t('healthInfo'), p.health === 'yes'
          ? <Row gap={10}><Txt size={15} color={c.ink2}>{health}</Txt><Pressable onPress={() => { s.setProfile({ health: 'skip', healthNote: '', healthConsentAt: null }); s.showToast(t('hDeleted')); }}><Txt w={700} size={14} color={c.red}>{t('delete')}</Txt></Pressable></Row>
          : health, undefined, true)}
      </Card>
      {section('privacyS')}
      <Card style={{ padding: 0 }}>
        {([['pubProfile', 'pubProfileS', 'pub'], ['hideBoard', 'hideBoardS', 'hideBoard'], ['autoShare', 'autoShareS', 'autoShare']] as [Key, Key, 'pub' | 'hideBoard' | 'autoShare'][]).filter(([, , k]) => FLAGS.board || k !== 'hideBoard').map(([a, b, k], i, arr) => (
          <Row key={k} gap={12} style={{ padding: 16, borderBottomWidth: i < arr.length - 1 ? 1 : 0, borderBottomColor: c.line }}>
            <View style={{ flex: 1 }}><Txt w={500} size={16}>{t(a)}</Txt><Txt size={12} color={c.ink2}>{t(b)}</Txt></View>
            <Toggle on={s.settings[k]} onPress={() => s.setSettings({ [k]: !s.settings[k] })} />
          </Row>
        ))}
      </Card>
      {section('appearance')}
      <Segmented<Theme> value={s.settings.theme} onChange={(v) => s.setSettings({ theme: v })} options={[{ k: 'light', label: t('light') }, { k: 'dark', label: t('darkT') }, { k: 'system', label: t('system') }]} />
      {section('language')}
      <Segmented value={s.settings.lang} onChange={(v) => s.setSettings({ lang: v })} options={[{ k: 'th', label: 'ไทย' }, { k: 'en', label: 'English' }]} />
      {section('account')}
      <Card style={{ padding: 0 }}>
        {row(t('homeGym'), gymOf(s.gyms, p.homeGymId).name, () => router.push('/home-gym'))}
        {FLAGS.moderation ? row(t('blockedUsers'), s.blocked.length ? String(s.blocked.length) : '', () => router.push('/blocked')) : null}
        {row(t('signOut'), '', async () => { await signOut(); if (REMOTE) s.resetAll(); else useApp.setState({ signedIn: false }); router.replace('/login'); }, true)}
      </Card>
      {section('more')}
      <Card style={{ padding: 0 }}>
        {row(t('contact'), LINKS.supportEmail, () => Linking.openURL('mailto:' + LINKS.supportEmail))}
        {row(t('termsL'), '', () => Linking.openURL(LINKS.terms))}
        {row(t('privacyL'), '', () => Linking.openURL(LINKS.privacy), true)}
      </Card>
      <Button kind="danger" title={t('deleteAcct')} onPress={confirmDelete} style={{ marginTop: 8 }} />
    </Screen>
  );
}
