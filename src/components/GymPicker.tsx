import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Hold } from '@/components/Holds';
import { Button, Chip, ErrorText, Field, Icon, Label, Radio, Row, Screen, StepHeader, Txt } from '@/components/ui';
import type { Grading } from '@/lib/data';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { HOLD, HOLD_KEYS, useTheme } from '@/lib/theme';

export function GymPicker({ mode = 'onboarding' }: { mode?: 'onboarding' | 'settings' }) {
  const { c } = useTheme();
  const t = useT();
  const gyms = useApp((s) => s.gyms);
  const home = useApp((s) => s.profile.homeGymId);
  const setProfile = useApp((s) => s.setProfile);
  const addGym = useApp((s) => s.addGym);
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(false);
  const [ng, setNg] = useState<{ name: string; area: string; grading: Grading; colors: string[] }>({ name: '', area: '', grading: 'v', colors: [] });
  const [err, setErr] = useState<string | null>(null);
  const list = useMemo(() => gyms.filter((g) => !q || (g.name + g.area).toLowerCase().includes(q.toLowerCase())), [gyms, q]);
  const sysLabel = (g: Grading) => t(g === 'v' ? 'sysV' : g === 'color' ? 'sysColor' : 'sysCircuit');

  const finish = async () => {
    if (mode === 'settings') return router.back();
    await useApp.getState().finishOnboarding();
    router.replace('/(tabs)/home');
    setTimeout(() => router.push({ pathname: '/log', params: { first: '1' } }), 350);
  };
  const saveGym = async () => {
    if (!ng.name.trim() || !ng.area.trim()) return setErr(t.lang === 'th' ? 'ใส่ชื่อยิมกับเขตหรือจังหวัดก่อน' : 'Add the gym name and area first');
    if (ng.grading === 'color' && ng.colors.length < 2) return setErr(t.lang === 'th' ? 'เลือกสีอย่างน้อย 2 สี เรียงจากง่ายไปยาก' : 'Pick at least 2 colors, easiest to hardest');
    const id = await addGym({ name: ng.name.trim(), area: ng.area.trim(), grading: ng.grading, colors: ng.grading === 'color' ? ng.colors : undefined });
    if (!id) return setErr(t('saveErr'));
    setProfile({ homeGymId: id });
    setAdding(false); setErr(null);
  };

  if (adding) {
    return (
      <Screen scroll header={<StepHeader step={6} />} footer={<><ErrorText>{err}</ErrorText><Button title={t('save')} onPress={saveGym} /><Button kind="ghost" title={t('cancel')} onPress={() => setAdding(false)} /></>}>
        <Txt w={800} size={24}>{t('gymAdd').replace('+ ', '')}</Txt>
        <Field value={ng.name} onChangeText={(v) => setNg({ ...ng, name: v })} placeholder={t.lang === 'th' ? 'ชื่อยิม' : 'Gym name'} />
        <Field value={ng.area} onChangeText={(v) => setNg({ ...ng, area: v })} placeholder={t.lang === 'th' ? 'เขต / จังหวัด' : 'Area / province'} />
        <Label>{t.lang === 'th' ? 'ระบบเกรดของยิม' : "Gym's grading system"}</Label>
        <Row gap={8}>{(['v', 'color', 'circuit'] as Grading[]).map((g) => <Chip key={g} label={sysLabel(g)} on={ng.grading === g} onPress={() => setNg({ ...ng, grading: g })} />)}</Row>
        {ng.grading === 'color' ? (
          <Row gap={10} wrap>
            {HOLD_KEYS.map((k) => {
              const i = ng.colors.indexOf(k);
              return (
                <Pressable key={k} onPress={() => setNg({ ...ng, colors: i >= 0 ? ng.colors.filter((x) => x !== k) : [...ng.colors, k] })}
                  style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: HOLD[k], borderWidth: i >= 0 ? 3 : 1, borderColor: i >= 0 ? c.pri : c.line, alignItems: 'center', justifyContent: 'center' }}>
                  {i >= 0 ? <Txt brand w={900} color={k === 'black' ? '#FFF' : '#0B1B33'}>{i + 1}</Txt> : null}
                </Pressable>
              );
            })}
          </Row>
        ) : null}
      </Screen>
    );
  }

  return (
    <Screen scroll header={mode === 'onboarding' ? <StepHeader step={6} /> : undefined}
      footer={<Button title={mode === 'onboarding' ? t('firstLog') : t('done')} onPress={finish} />}>
      <View><Txt w={800} size={24}>{t('gymT')}</Txt><Txt size={14} color={c.ink2}>{t('gymS')}</Txt></View>
      <Field value={q} onChangeText={setQ} placeholder={t('gymSearch')} left={Icon.search(c.ink2)} />
      {list.map((g) => {
        const on = home === g.id;
        return (
          <Pressable key={g.id} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => setProfile({ homeGymId: g.id })}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 12, borderWidth: 2, borderColor: on ? c.link : c.line, backgroundColor: c.card }}>
            <View style={{ width: 46, height: 46, borderRadius: 10, backgroundColor: c.card2, alignItems: 'center', justifyContent: 'center' }}><Hold i={g.name.length} color="#FFC431" size={28} /></View>
            <View style={{ flex: 1 }}>
              <Txt w={700} size={16}>{g.name}</Txt>
              <Txt size={13} color={c.ink2}>{g.area} · {sysLabel(g.grading)}</Txt>
            </View>
            <Radio on={on} />
          </Pressable>
        );
      })}
      {list.length === 0 ? <Txt center color={c.ink2}>{t('gymNone')}</Txt> : null}
      <Pressable onPress={() => { setAdding(true); setNg({ name: q, area: '', grading: 'v', colors: [] }); }} style={{ height: 54, borderRadius: 12, borderWidth: 2, borderStyle: 'dashed', borderColor: c.ink2, alignItems: 'center', justifyContent: 'center' }}>
        <Txt w={600}>{t('gymAdd')}</Txt>
      </Pressable>
    </Screen>
  );
}
