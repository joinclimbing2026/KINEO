import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Supabase client. Set these in `.env` (see .env.example):
 *   EXPO_PUBLIC_SUPABASE_URL=...
 *   EXPO_PUBLIC_SUPABASE_ANON_KEY=...
 * When they are missing the app runs in local "demo mode" with mock data.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anon = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null = url && anon
  ? createClient(url, anon, { auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false } })
  : null;

/** Demo mode (mock data, OTP 123456) exists ONLY in dev builds. A release build without env is a config error (see CONFIG_ERROR), never a demo. */
export const DEMO_MODE = !supabase && __DEV__;
export const CONFIG_ERROR = !supabase && !__DEV__;
