import { REMOTE, deleteAccountRemote } from './remote';
import { DEMO_MODE, supabase } from './supabase';

/** Demo OTP used only in demo mode (no Supabase). Never reachable in production builds (see FLAGS.devOtpHint). */
export const DEMO_OTP = '123456';

type Res = { ok: boolean; error?: string };

// ---- Email one-time code (v1) ----
export async function startEmailOtp(email: string): Promise<Res> {
  if (DEMO_MODE || !supabase) return { ok: true };
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
  return { ok: !error, error: error?.message };
}

export async function verifyEmailOtp(email: string, code: string): Promise<Res> {
  if (DEMO_MODE || !supabase) return { ok: code === DEMO_OTP };
  const { error } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' });
  return { ok: !error, error: error?.message };
}

// ---- Phone OTP: deferred (FLAGS.phoneOtp = false), kept for later ----
export async function startPhoneOtp(e164: string): Promise<Res> {
  if (DEMO_MODE || !supabase) return { ok: true };
  const { error } = await supabase.auth.signInWithOtp({ phone: e164 });
  return { ok: !error, error: error?.message };
}

export async function verifyPhoneOtp(e164: string, code: string): Promise<Res> {
  if (DEMO_MODE || !supabase) return { ok: code === DEMO_OTP };
  const { error } = await supabase.auth.verifyOtp({ phone: e164, token: code, type: 'sms' });
  return { ok: !error, error: error?.message };
}

/**
 * Google / Apple sign-in.
 * Production (needs a development build, not Expo Go; see specs/auth-flow.md):
 *  - Apple:  expo-apple-authentication -> identityToken + nonce -> supabase.auth.signInWithIdToken({ provider: 'apple', token, nonce })
 *  - Google: @react-native-google-signin/google-signin -> idToken -> supabase.auth.signInWithIdToken({ provider: 'google', token })
 * Demo mode just signs in.
 */
export async function signInWithOAuth(_provider: 'google' | 'apple'): Promise<boolean> {
  // Real mode: providers are not enabled yet (waiting for Google OAuth client + Apple key) -> never fake a session.
  if (REMOTE) return false;
  await new Promise((r) => setTimeout(r, 700));
  return true;
}

export async function signOut() {
  if (supabase) await supabase.auth.signOut();
}

/** Delete the account and ALL data (Apple 5.1.1(v) / Google Play). See remote.deleteAccountRemote. */
export async function deleteAccount(): Promise<Res> {
  if (!REMOTE) return { ok: true };
  const r = await deleteAccountRemote();
  if (r.ok) await supabase?.auth.signOut();
  return r;
}
