import { router } from 'expo-router';
import React, { useState } from 'react';
import { Linking, Platform, Pressable, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Fox, Wordmark } from '@/components/Fox';
import { Button, ErrorText, Field, Row, Screen, Txt } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { signInWithOAuth, startEmailOtp, startPhoneOtp } from '@/lib/auth';
import { REMOTE, signInPassword } from '@/lib/remote';
import { syncAll } from '@/lib/sync';
import { FLAGS, LINKS } from '@/lib/flags';

export default function Login() {
  const { c } = useTheme();
  const t = useT();
  const lang = useApp((s) => s.settings.lang);
  const setSettings = useApp((s) => s.setSettings);
  const [phone, setPhone] = useState(useApp.getState().phone);
  const [email, setEmail] = useState(useApp.getState().email);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [taps, setTaps] = useState(0);
  const [rEmail, setREmail] = useState('');
  const [rPass, setRPass] = useState('');
  const showReviewer = FLAGS.reviewerLogin && taps >= 7;
  const digits = phone.replace(/\D/g, '').replace(/^0/, '');
  const valid = /^[689]\d{8}$/.test(digits);
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

  const sendOtp = async () => {
    if (!valid) { setErr(t('phoneErr')); return; }
    setBusy('otp');
    await startPhoneOtp('+66' + digits);
    useApp.setState({ phone: digits });
    setBusy(null);
    router.push('/otp');
  };
  const sendEmailOtp = async () => {
    if (!emailValid) { setErr(t('emailErr')); return; }
    setBusy('otp');
    const res = await startEmailOtp(email.trim());
    setBusy(null);
    if (!res.ok) { setErr(res.error ?? t('emailErr')); return; }
    useApp.setState({ email: email.trim() });
    router.push('/otp');
  };
  const social = async (p: 'google' | 'apple') => {
    setBusy(p);
    const ok = await signInWithOAuth(p);
    setBusy(null);
    if (!ok) { setErr(t('oauthSoon')); return; }
    useApp.setState({ signedIn: true });
    router.replace(useApp.getState().onboarded ? '/(tabs)/home' : '/onboarding/about');
  };
  const reviewerSignIn = async () => {
    setBusy('rev'); setErr(null);
    if (REMOTE) {
      const res = await signInPassword(rEmail.trim(), rPass);
      if (!res.ok) { setBusy(null); setErr(t('signInErr')); return; }
      await syncAll();
    } else {
      useApp.setState({ signedIn: true }); // demo mode (dev builds only)
    }
    setBusy(null);
    router.replace(useApp.getState().onboarded ? '/(tabs)/home' : '/onboarding/about');
  };

  return (
    <Screen scroll>
      <Row style={{ justifyContent: 'flex-end' }}>
        <Pressable accessibilityRole="button" onPress={() => setSettings({ lang: lang === 'en' ? 'th' : 'en' })} hitSlop={10} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Txt brand w={800} color={c.link}>{lang.toUpperCase()}</Txt>
          <Svg width={20} height={20} viewBox="0 0 24 24"><Circle cx={12} cy={12} r={9} stroke={c.link} strokeWidth={2} fill="none" /><Path d="M3 12 H21 M12 3 C15 6 15 18 12 21 C9 18 9 6 12 3" stroke={c.link} strokeWidth={2} fill="none" /></Svg>
        </Pressable>
      </Row>
      <View style={{ alignItems: 'center', marginTop: 8 }}>
        <Pressable accessibilityLabel="Kineo" onPress={() => setTaps((n) => n + 1)}><Fox width={206} pose="wave" anim /></Pressable>
        <View style={{ marginTop: 6 }}><Wordmark size={46} color={c.brand} /></View>
        <Txt size={15} color={c.ink2} center>{t('loginSub')}</Txt>
      </View>
      <View style={{ gap: 12, marginTop: 18 }}>
        {FLAGS.emailOtp ? (
          <>
            <Field placeholder={t('emailPh')} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" value={email}
              onChangeText={(v: string) => { setEmail(v); setErr(null); }} style={{ fontFamily: 'Nunito_600SemiBold' }} />
            <ErrorText>{err}</ErrorText>
            <Button title={t('getOtp')} onPress={sendEmailOtp} loading={busy === 'otp'} kind={emailValid ? 'primary' : 'secondary'} />
          </>
        ) : FLAGS.phoneOtp ? (
          <>
            <Field
              left={<Txt brand w={800} color={c.link}>TH +66</Txt>}
              placeholder={t('phonePh')} keyboardType="phone-pad" value={phone} maxLength={12}
              onChangeText={(v) => { setPhone(v); setErr(null); }} style={{ fontFamily: 'Nunito_600SemiBold' }}
            />
            <ErrorText>{err}</ErrorText>
            <Button title={t('getOtp')} onPress={sendOtp} loading={busy === 'otp'} kind={valid ? 'primary' : 'secondary'} />
          </>
        ) : null}
        <Row gap={10}><View style={{ flex: 1, height: 1, backgroundColor: c.line }} /><Txt size={13} color={c.ink2}>{t('or')}</Txt><View style={{ flex: 1, height: 1, backgroundColor: c.line }} /></Row>
        {err && !FLAGS.emailOtp && !FLAGS.phoneOtp ? <ErrorText>{err}</ErrorText> : null}
        {showReviewer ? (
          <View style={{ gap: 10, padding: 14, borderRadius: 14, backgroundColor: c.card2 }}>
            <Txt w={700} size={13} color={c.ink2}>{t('reviewerLogin')}</Txt>
            <Field placeholder={t('emailPh')} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} value={rEmail} onChangeText={(v: string) => { setREmail(v); setErr(null); }} />
            <Field placeholder={t('password')} secureTextEntry autoCapitalize="none" value={rPass} onChangeText={(v: string) => { setRPass(v); setErr(null); }} />
            <Button title={t('signIn')} onPress={reviewerSignIn} loading={busy === 'rev'} disabled={!rEmail || !rPass} />
          </View>
        ) : null}
        {/* TODO(store): use official Google / Apple sign-in buttons from their SDKs (expo-apple-authentication, Google Sign-In). */}
        <Button kind="secondary" title={t('google')} loading={busy === 'google'} onPress={() => social('google')} />
        {Platform.OS !== 'android' ? <Button kind="dark" title={t('apple')} loading={busy === 'apple'} onPress={() => social('apple')} /> : null}
        <Txt size={12} color={c.ink2} center style={{ marginTop: 6 }}>
          {t('consentA')}
          <Txt size={12} w={700} color={c.link} onPress={() => Linking.openURL(LINKS.terms)}>{t('terms')}</Txt>
          {t('and')}
          <Txt size={12} w={700} color={c.link} onPress={() => Linking.openURL(LINKS.privacy)}>{t('privacy')}</Txt>
        </Txt>
      </View>
    </Screen>
  );
}
