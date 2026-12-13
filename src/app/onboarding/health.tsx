import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Button, Checkbox, ErrorText, Field, Icon, OptionCard, Row, Screen, StepHeader, Txt } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useApp, type Health } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function HealthStep() {
  const { c } = useTheme();
  const t = useT();
  const p = useApp((s) => s.profile);
  const setProfile = useApp((s) => s.setProfile);
  const [consent, setConsent] = useState(!!p.healthConsentAt);
  const [err, setErr] = useState<string | null>(null);
  const next = () => {
    if (!p.health) return setErr(t('errHPick'));
    if (p.health === 'yes' && !consent) return setErr(t('errHConsent'));
    // PDPA: store the consent timestamp; drop the note when not consented / not "yes".
    setProfile(p.health === 'yes' ? { healthConsentAt: Date.now() } : { healthConsentAt: null, healthNote: '' });
    router.push('/onboarding/sport');
  };
  return (
    <Screen scroll header={<StepHeader step={4} />} footer={<><ErrorText>{err}</ErrorText><Button title={t('next')} onPress={next} /></>}>
      <View style={{ width: 64, height: 64, borderRadius: 18, backgroundColor: c.card2, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={34} height={34} viewBox="0 0 24 24"><Path d="M12 3 L19 6 V11.5 C19 16 16 19.4 12 21 C8 19.4 5 16 5 11.5 V6 Z" fill={c.brand} /><Path d="M12 9.2 C11 7.9 8.8 8.3 8.8 10.1 C8.8 11.9 12 14.2 12 14.2 C12 14.2 15.2 11.9 15.2 10.1 C15.2 8.3 13 7.9 12 9.2 Z" fill="#FFC431" /></Svg>
      </View>
      <View><Txt w={800} size={24}>{t('healthT')}</Txt><Txt size={14} color={c.ink2}>{t('healthS')}</Txt></View>
      {(['no', 'yes', 'skip'] as Health[]).map((h) => <OptionCard key={h} title={t(`h_${h}`)} on={p.health === h} onPress={() => { setProfile({ health: h }); setErr(null); }} />)}
      {p.health === 'yes' ? (
        <View style={{ gap: 12 }}>
          <Field value={p.healthNote} onChangeText={(v) => setProfile({ healthNote: v.slice(0, 200) })} placeholder={t('hNotePh')} multiline style={{ minHeight: 80, textAlignVertical: 'top', fontSize: 15 }} />
          <Checkbox on={consent} onPress={() => { setConsent(!consent); setErr(null); }}><Txt size={14}>{t('hConsent')}</Txt></Checkbox>
        </View>
      ) : null}
      <Row gap={10} style={{ padding: 12, borderRadius: 12, backgroundColor: c.card2, alignItems: 'flex-start' }}>
        {Icon.lock(c.ink2, 16)}
        <Txt size={13} color={c.ink2} style={{ flex: 1 }}>{t('hFoot')}</Txt>
      </Row>
    </Screen>
  );
}
