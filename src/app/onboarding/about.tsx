import { router } from 'expo-router';
import React, { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Button, ErrorText, Field, Label, Row, Screen, StepHeader, Txt } from '@/components/ui';
import { isClean } from '@/lib/contentFilter';
import { useT } from '@/lib/i18n';
import { ageFrom, useApp, type Gender } from '@/lib/store';
import { useTheme } from '@/lib/theme';

const HAIR: Record<Gender, string> = { m: 'short', f: 'pony', x: 'bun' };
const SUGGEST = { th: ['ตาล', 'ตาลไต่ผนัง', 'มือชอล์ก', 'นักตก'], en: ['Tan', 'WallTan', 'ChalkHands', 'Faller'] };

export default function About() {
  const { c } = useTheme();
  const t = useT();
  const profile = useApp((s) => s.profile);
  const setProfile = useApp((s) => s.setProfile);
  const [nickErr, setNickErr] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [y, setY] = useState(profile.dob?.slice(0, 4) ?? '');
  const [m, setM] = useState(profile.dob?.slice(5, 7) ?? '');
  const [d, setD] = useState(profile.dob?.slice(8, 10) ?? '');

  const pickGender = (g: Gender) => { setProfile({ gender: g, avatar: { ...profile.avatar, hair: HAIR[g] } }); setErr(null); };
  const next = () => {
    const n = profile.nickname.trim();
    if (!n) return setNickErr(t('nickE1'));
    if (n.length > 20) return setNickErr(t('nickE2'));
    if (!isClean(n)) return setNickErr(t('filterErr'));
    if (!profile.gender) return setErr(t('errGender'));
    const yy = Number(y), mm = Number(m), dd = Number(d);
    const valid = yy > 1900 && mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31;
    if (!valid) return setErr(t('errDob'));
    const dob = `${yy}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
    if (!(ageFrom(dob) >= 13)) return setErr(t('errAge'));
    setProfile({ dob, nickname: n });
    router.push('/onboarding/avatar');
  };

  return (
    <Screen scroll header={<StepHeader step={1} />} footer={<><ErrorText>{err}</ErrorText><Button title={t('next')} onPress={next} /></>}>
      <Row gap={16}>
        <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: c.card2, overflow: 'hidden', borderWidth: 4, borderColor: c.card }}>
          <Avatar cfg={profile.avatar} pose="happy" crop="bust" size={76} />
        </View>
        <View style={{ flex: 1 }}>
          <Txt w={800} size={24}>{t('aboutT')}</Txt>
          <Txt size={14} color={c.ink2}>{t('aboutS')}</Txt>
        </View>
      </Row>
      <Label>{t('nickL')}</Label>
      <Field value={profile.nickname} placeholder={t('nickPh')} maxLength={24} onChangeText={(v) => { setProfile({ nickname: v }); setNickErr(null); }}
        right={<Txt brand size={13} color={c.ink2}>{profile.nickname.length}/20</Txt>} />
      {nickErr ? <Txt w={600} size={13} color={c.red}>{nickErr}</Txt> : null}
      <Row gap={8} wrap>
        {SUGGEST[t.lang].map((s) => (
          <Pressable key={s} onPress={() => { setProfile({ nickname: s }); setNickErr(null); }} style={{ paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, backgroundColor: c.card2 }}>
            <Txt size={14}>{s}</Txt>
          </Pressable>
        ))}
      </Row>
      <Label hint={t('genderH')}>{t('genderL')}</Label>
      <Row gap={8}>
        {(['m', 'f', 'x'] as Gender[]).map((g) => {
          const on = profile.gender === g;
          return (
            <Pressable key={g} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => pickGender(g)}
              style={{ flex: 1, height: 52, borderRadius: 12, borderWidth: 2, borderColor: on ? c.pri : c.line, backgroundColor: on ? c.pri : c.card, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
              <Txt w={700} size={14} center color={on ? '#FFFFFF' : c.ink}>{t(g === 'm' ? 'gM' : g === 'f' ? 'gF' : 'gX')}</Txt>
            </Pressable>
          );
        })}
      </Row>
      <Label hint={t('dobH')}>{t('dobL')}</Label>
      {/* Simple D / M / Y inputs work everywhere (incl. Expo Go). Swap for @react-native-community/datetimepicker in a dev build if preferred. */}
      <Row gap={8}>
        <View style={{ flex: 1 }}><Field value={d} onChangeText={(v) => { setD(v.replace(/\D/g, '')); setErr(null); }} placeholder={t.lang === 'th' ? 'วัน' : 'DD'} keyboardType="number-pad" maxLength={2} style={{ textAlign: 'center' }} /></View>
        <View style={{ flex: 1 }}><Field value={m} onChangeText={(v) => { setM(v.replace(/\D/g, '')); setErr(null); }} placeholder={t.lang === 'th' ? 'เดือน' : 'MM'} keyboardType="number-pad" maxLength={2} style={{ textAlign: 'center' }} /></View>
        <View style={{ flex: 1.4 }}><Field value={y} onChangeText={(v) => { setY(v.replace(/\D/g, '')); setErr(null); }} placeholder={t.lang === 'th' ? 'ปี ค.ศ.' : 'YYYY'} keyboardType="number-pad" maxLength={4} style={{ textAlign: 'center' }} /></View>
      </Row>
      {Platform.OS === 'web' ? null : null}
    </Screen>
  );
}
