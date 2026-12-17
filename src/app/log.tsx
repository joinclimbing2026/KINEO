import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { Button, Chip, ErrorText, Field, Icon, Label, Row, Screen, TagFill, Toggle, TopBar, Txt } from '@/components/ui';
import { CIRCUIT, CIRCUIT_TIERS, HOLD_TYPES, STYLE_GROUPS, type Status } from '@/lib/data';
import { isClean } from '@/lib/contentFilter';
import { circuitName, useT, type Key } from '@/lib/i18n';
import { gymOf, useApp } from '@/lib/store';
import { HOLD, HOLD_KEYS, useTheme } from '@/lib/theme';

export default function LogRoute() {
  const { c } = useTheme();
  const t = useT();
  const { first } = useLocalSearchParams<{ first?: string }>();
  const gyms = useApp((s) => s.gyms);
  const homeGym = useApp((s) => s.profile.homeGymId);
  const autoShare = useApp((s) => s.settings.autoShare);
  const [gymId, setGymId] = useState(gyms.some((g) => g.id === homeGym) ? homeGym : (gyms[0]?.id ?? homeGym));
  const gym = gymOf(gyms, gymId);
  const defaults = (g = gym) => (g.grading === 'circuit' ? 6 : g.grading === 'color' ? 0 : 4);
  const [grade, setGrade] = useState(defaults());
  const [hold, setHold] = useState(gym.grading === 'color' ? gym.colors?.[0] ?? 'yellow' : 'yellow');
  const [styles, setStyles] = useState<string[]>([]);
  const [holdTypes, setHoldTypes] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>('sent');
  const [attempts, setAttempts] = useState(1);
  const [note, setNote] = useState('');
  const pub = useApp((s) => s.settings.pub);
  const [share, setShare] = useState(autoShare && pub); // private profile: share starts off even with auto-share on
  const [makePublic, setMakePublic] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const switchGym = (id: string) => {
    const g = gymOf(gyms, id);
    setGymId(id); setGrade(defaults(g));
    if (g.grading === 'color') setHold(g.colors?.[0] ?? 'yellow');
  };
  const toggle = (list: string[], set: (v: string[]) => void, v: string, max = 99) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : list.length >= max ? list : [...list, v]);

  const [saving, setSaving] = useState(false);
  const save = async () => {
    if (saving) return;
    if (styles.length === 0) return setErr(t('errStyle'));
    if (!isClean(note)) return setErr(t('filterErr'));
    setSaving(true);
    const res = await useApp.getState().addRoute({ gymId, grade, hold, styles, holdTypes, status, attempts: status === 'flash' ? 1 : attempts, note: note.trim(), shared: share });
    setSaving(false);
    if (!res.ok || !res.route) return setErr(/content_not_allowed/.test(res.error ?? '') ? t('filterErr') : t('saveErr'));
    if (share && makePublic && !pub) useApp.getState().setSettings({ pub: true }); // route saved as shared: now make the profile public
    router.replace({ pathname: '/celebrate', params: { id: res.route.id } });
  };

  const circuitPicker = useMemo(() => (
    <View style={{ padding: 12, borderRadius: 14, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, gap: 10 }}>
      {CIRCUIT_TIERS.map(([tier, a, b]) => (
        <Row key={tier} gap={10} style={{ minHeight: 44 }}>
          <Txt w={700} size={12} color={c.ink2} style={{ width: 84 }}>{t(tier as Key)}</Txt>
          <Row gap={6} wrap style={{ flex: 1 }}>
            {CIRCUIT.slice(a, b + 1).map((tag) => {
              const on = grade === tag.i;
              const s = tag.half ? 34 : 44;
              return (
                <Pressable key={tag.i} accessibilityLabel={circuitName(t.lang, tag.i)} accessibilityState={{ selected: on }} onPress={() => setGrade(tag.i)}
                  style={{ padding: 2, borderRadius: 30, borderWidth: 2.5, borderColor: on ? c.pri : 'transparent' }}>
                  <TagFill colors={tag.colors} style={{ width: s, height: s, borderRadius: s / 2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.line }}>
                    <View style={{ width: s - 12, height: s - 12, borderRadius: (s - 12) / 2, borderWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.6)' }} />
                  </TagFill>
                </Pressable>
              );
            })}
          </Row>
        </Row>
      ))}
      <Row gap={8} style={{ borderTopWidth: 1, borderTopColor: c.line, paddingTop: 10 }}>
        {CIRCUIT.slice(13).map((tag) => {
          const on = grade === tag.i;
          return (
            <Pressable key={tag.i} onPress={() => setGrade(tag.i)} style={{ flex: 1, height: 44, borderRadius: 999, borderWidth: 1, borderColor: on ? c.pri : c.line, backgroundColor: on ? c.pri : c.card, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <TagFill colors={tag.colors} style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.line }}>
                <Txt brand w={900} size={11} color={tag.ink}>{tag.special ? '★' : 'P'}</Txt>
              </TagFill>
              <Txt w={600} size={14} color={on ? '#FFF' : c.ink}>{circuitName(t.lang, tag.i)}</Txt>
            </Pressable>
          );
        })}
      </Row>
    </View>
  ), [grade, c, t.lang]);

  const circName = gym.grading === 'circuit' ? circuitName(t.lang, grade) + (CIRCUIT[grade]?.v ? ` · ${CIRCUIT[grade].v}` : '') : '';

  return (
    <Screen scroll header={<TopBar close title={first ? t('logFirst') : t('logT')} />} footer={<><ErrorText>{err}</ErrorText><Button title={t('save')} onPress={save} /></>}>
      <Label>{t('gym')}</Label>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {gyms.map((g) => <Chip key={g.id} label={g.name} on={g.id === gymId} onPress={() => switchGym(g.id)} />)}
      </ScrollView>

      <Row style={{ justifyContent: 'space-between', marginTop: 6 }}>
        <Txt w={700} size={16}>{t('grade')}</Txt>
        <Txt w={700} size={13} color={c.ink2}>{gym.grading === 'circuit' ? circName : gym.grading === 'color' ? t('colorSys') : 'V-scale'}</Txt>
      </Row>
      {gym.grading === 'circuit' ? circuitPicker : gym.grading === 'color' ? (
        <Row gap={8} wrap>
          {(gym.colors ?? []).map((k, i) => {
            const on = hold === k;
            return (
              <Pressable key={k} onPress={() => { setHold(k); setGrade(i); }} style={{ minWidth: 64, height: 48, paddingHorizontal: 12, borderRadius: 10, borderWidth: 2, borderColor: HOLD[k], backgroundColor: on ? HOLD[k] : c.card, alignItems: 'center', justifyContent: 'center' }}>
                <Txt w={700} color={on ? (k === 'black' ? '#FFF' : '#2A2346') : c.ink}>{t(`hold_${k}` as Key)}</Txt>
              </Pressable>
            );
          })}
        </Row>
      ) : (
        <Row gap={8} wrap>
          {Array.from({ length: 11 }, (_, i) => {
            const on = grade === i;
            return (
              <Pressable key={i} onPress={() => setGrade(i)} style={{ width: 56, height: 48, borderRadius: 10, borderWidth: 1, borderColor: c.line, backgroundColor: on ? c.ink : c.card, alignItems: 'center', justifyContent: 'center' }}>
                <Txt brand w={700} size={16} color={on ? c.bg : c.ink}>V{i}</Txt>
              </Pressable>
            );
          })}
        </Row>
      )}
      {gym.grading === 'circuit' ? <Txt size={12} color={c.ink2}>{t('circuitSys')}</Txt> : null}

      {gym.grading !== 'color' ? (
        <>
          <Row style={{ justifyContent: 'space-between', marginTop: 6 }}><Txt w={700} size={16}>{t('holdColor')}</Txt><Txt w={600} size={13}>{t(`hold_${hold}` as Key)}</Txt></Row>
          <Row gap={12} wrap>
            {HOLD_KEYS.map((k) => (
              <Pressable key={k} accessibilityLabel={t(`hold_${k}` as Key)} onPress={() => setHold(k)}
                style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: HOLD[k], borderWidth: hold === k ? 3 : 1, borderColor: hold === k ? c.pri : c.line }} />
            ))}
          </Row>
        </>
      ) : null}

      <Row style={{ justifyContent: 'space-between', marginTop: 6 }}><Txt w={700} size={16}>{t('style')}</Txt><Txt brand w={700} size={13}>{styles.length}/3</Txt></Row>
      {STYLE_GROUPS.map(([g, items]) => (
        <View key={g} style={{ gap: 6 }}>
          <Txt size={12} color={c.ink2}>{t(g as Key)}</Txt>
          <Row gap={6} wrap>{items.map((s) => <Chip key={s} label={s} on={styles.includes(s)} onPress={() => { toggle(styles, setStyles, s, 3); setErr(null); }} />)}</Row>
        </View>
      ))}
      <Label>{t('holdTypes')}</Label>
      <Row gap={6} wrap>{HOLD_TYPES.map((s) => <Chip key={s} label={s} on={holdTypes.includes(s)} onPress={() => toggle(holdTypes, setHoldTypes, s)} />)}</Row>

      <Label>{t('status')}</Label>
      <Row gap={8}>
        {(['sent', 'flash', 'project'] as Status[]).map((s) => {
          const on = status === s;
          const bg = { sent: c.stSent, flash: c.stFlash, project: c.stProject }[s];
          return (
            <Pressable key={s} onPress={() => { setStatus(s); if (s === 'flash') setAttempts(1); }} style={{ flex: 1, height: 68, borderRadius: 12, backgroundColor: on ? bg : c.card, borderWidth: 2, borderColor: on ? bg : c.line, alignItems: 'center', justifyContent: 'center' }}>
              <Txt w={700} size={17} color={on ? '#0B1B33' : c.ink}>{t(`st_${s}` as Key)}</Txt>
              <Txt size={12} color={on ? '#0B1B33' : c.ink2}>{t(s === 'sent' ? 'sentSub' : s === 'flash' ? 'flashSub' : 'projSub')}</Txt>
            </Pressable>
          );
        })}
      </Row>
      <Row gap={12} style={{ padding: 12, borderRadius: 12, backgroundColor: c.card }}>
        <View style={{ flex: 1 }}><Txt w={600}>{t('attempts')}</Txt>{status === 'flash' ? <Txt size={12} color={c.ink2}>{t('flashLock')}</Txt> : null}</View>
        {status !== 'flash' ? <Pressable onPress={() => setAttempts(Math.max(1, attempts - 1))} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.card2, alignItems: 'center', justifyContent: 'center' }}><Txt w={700} size={24}>−</Txt></Pressable> : null}
        <Txt brand w={800} size={26} style={{ minWidth: 40, textAlign: 'center' }}>{status === 'flash' ? 1 : attempts}</Txt>
        {status !== 'flash' ? <Pressable onPress={() => setAttempts(attempts + 1)} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.card2, alignItems: 'center', justifyContent: 'center' }}><Txt w={700} size={24}>+</Txt></Pressable> : null}
      </Row>
      <Label>{t('note')}</Label>
      <Field value={note} onChangeText={setNote} placeholder={t('notePh')} multiline style={{ minHeight: 60, fontSize: 15, textAlignVertical: 'top' }} />
      <Row gap={12} style={{ padding: 14, borderRadius: 12, backgroundColor: c.card }}>
        <View style={{ flex: 1 }}><Txt w={600}>{t('shareFeed')}</Txt><Txt size={12} color={c.ink2}>{t('shareFeedS')}</Txt></View>
        <Toggle on={share} onPress={() => {
          if (share) { setShare(false); setMakePublic(false); return; }
          if (pub) { setShare(true); return; }
          Alert.alert(t('shareDlgT'), t('shareDlgS'), [{ text: t('cancel'), style: 'cancel' }, { text: t('shareDlgOk'), onPress: () => { setShare(true); setMakePublic(true); } }]);
        }} />
      </Row>
      {/* TODO(v2): clip upload (expo-image-picker / expo-camera → Supabase Storage). */}
    </Screen>
  );
}
