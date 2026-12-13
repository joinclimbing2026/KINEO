import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Button, ErrorText, Icon, IconButton, Row, Screen, Txt } from '@/components/ui';
import { DEMO_OTP, startEmailOtp, startPhoneOtp, verifyEmailOtp, verifyPhoneOtp } from '@/lib/auth';
import { FLAGS } from '@/lib/flags';
import { useT } from '@/lib/i18n';
import { DEMO_MODE } from '@/lib/supabase';
import { useApp } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function Otp() {
  const { c } = useTheme();
  const t = useT();
  const phone = useApp((s) => s.phone);
  const email = useApp((s) => s.email);
  const byEmail = FLAGS.emailOtp;
  const [code, setCode] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [left, setLeft] = useState(30);
  const [busy, setBusy] = useState(false);
  const input = useRef<any>(null);
  useEffect(() => { const id = setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000); return () => clearInterval(id); }, []);

  const verify = async (v = code) => {
    if (v.length < 6 || busy) return;
    setBusy(true);
    const res = byEmail ? await verifyEmailOtp(email, v) : await verifyPhoneOtp('+66' + phone, v);
    setBusy(false);
    if (!res.ok) { setErr(t('otpWrong')); setCode(''); return; }
    useApp.setState({ signedIn: true });
    router.replace(useApp.getState().onboarded ? '/(tabs)/home' : '/onboarding/about');
  };
  const pretty = phone.replace(/(\d{2})(\d{3})(\d{4})/, '$1 $2 $3');

  return (
    <Screen footer={<Button title={t('verify')} onPress={() => verify()} loading={busy} disabled={code.length < 6} />}>
      <IconButton label="back" onPress={() => router.back()}>{Icon.back(c.ink)}</IconButton>
      <Txt w={800} size={28} style={{ marginTop: 18 }}>{t('otpTitle')}</Txt>
      <Row gap={8}>
        <Txt color={c.ink2}>{t('otpSent')} {byEmail ? email : '+66 ' + pretty}</Txt>
        <Pressable onPress={() => router.back()}><Txt w={700} color={c.link}>{t('change')}</Txt></Pressable>
      </Row>
      <Pressable onPress={() => input.current?.focus()} style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
        {Array.from({ length: 6 }, (_, i) => (
          <View key={i} style={{ flex: 1, height: 58, borderRadius: 12, borderWidth: 2, borderColor: err ? c.red : i === code.length ? c.pri : c.line, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}>
            <Txt brand w={800} size={24}>{code[i] ?? ''}</Txt>
          </View>
        ))}
      </Pressable>
      <TextInput ref={input} value={code} autoFocus keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="sms-otp" maxLength={6}
        onChangeText={(v) => { const d = v.replace(/\D/g, ''); setCode(d); setErr(null); if (d.length === 6) verify(d); }}
        style={{ position: 'absolute', opacity: 0, height: 1, width: 1 }} />
      <View style={{ marginTop: 14 }}><ErrorText>{err}</ErrorText></View>
      <View style={{ alignItems: 'center', marginTop: 10 }}>
        {left > 0
          ? <Txt size={14} color={c.ink2}>{t('resendIn')} 0:{String(left).padStart(2, '0')}</Txt>
          : <Pressable onPress={() => { if (byEmail) startEmailOtp(email); else startPhoneOtp('+66' + phone); setLeft(30); }}><Txt w={700} color={c.link}>{t('resend')}</Txt></Pressable>}
      </View>
      {DEMO_MODE && FLAGS.devOtpHint ? (
        <Pressable onPress={() => { setCode(DEMO_OTP); verify(DEMO_OTP); }} style={{ alignSelf: 'center', marginTop: 24, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: '#FFF1C7' }}>
          <Txt w={600} size={13} color="#0B1B33">{t('otpHint')}</Txt>
        </Pressable>
      ) : null}
    </Screen>
  );
}
