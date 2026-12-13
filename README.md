# Kineo — iOS & Android app (Expo / React Native)

Multi-sport workout logger, v1 = indoor climbing. Dark mode by default, Thai + English.
Full product spec: [`docs/HANDOFF.md`](docs/HANDOFF.md).

## Run it (5 minutes)

```bash
npm install
npx expo start          # scan the QR code with Expo Go (iOS / Android)
```

No backend needed to try it: without `.env` the app runs in **demo mode** — mock data, OTP code `123456`,
fake purchase for Kineo Pro, canned AI answers. Everything is saved on the device.

Web preview (for quick checks only): `npx expo start --web`.

## Project layout

```
src/app/                 Expo Router screens (file = route)
  index.tsx              Splash → login / onboarding / home
  login.tsx, otp.tsx     Phone OTP, Google, Apple
  onboarding/            about → avatar → lifestyle → health → sport → intro → gym
  (tabs)/                home (Community / Me), board, profile  + custom TabBar
  log.tsx                Log route sheet (V-scale / colors / circuit)
  route/[id].tsx         Route detail (+1 attempt, mark sent)
  celebrate.tsx          Sent / Flash / Project celebration
  pro.tsx                Kineo Pro paywall + success
  ai.tsx                 Ask Kineo chat (Pro)
  sport-switch.tsx       Sport switcher sheet (climbing + coming-soon waitlist)
  settings.tsx, edit-avatar.tsx, home-gym.tsx
src/components/          ui.tsx (design system), Fox (mascot SVG), Avatar (ported SVG), Holds, PostCard, LockCard, TabBar …
src/lib/                 theme (tokens, dark default), i18n (TH/EN strings), store (zustand + AsyncStorage),
                         data (types, circuit tags, mock data), supabase, auth, purchases, ai
supabase/migrations/     0001_init.sql — tables, RLS, leaderboard view
supabase/functions/      ask-kineo — Claude API proxy (Pro-gated)
docs/HANDOFF.md          Product + design spec
```

## Go live — checklist

1. **Supabase**: create a project → run `supabase/migrations/0001_init.sql` → enable Phone (SMS provider), Google and Apple auth → copy URL + anon key into `.env` (see `.env.example`).
2. **Wire data**: `src/lib/store.ts` holds mock data. Replace `addRoute / updateRoute / toggleCheer / setProfile` with Supabase calls (routes, cheers, profiles, health_info tables). Health info goes to `health_info` only with `consent_at`.
3. **Auth**: `src/lib/auth.ts` already calls `supabase.auth.signInWithOtp / verifyOtp` when Supabase is configured. For Google/Apple add `expo-apple-authentication` + `@react-native-google-signin/google-signin` and `signInWithIdToken` (needs a development build). Use the official buttons.
4. **Subscriptions**: `npx expo install react-native-purchases` → products `kineo_pro_yearly` (7-day trial) and `kineo_pro_monthly`, entitlement `pro` → implement `src/lib/purchases.ts`. Show prices from the store, not the hard-coded ฿. Add a RevenueCat webhook → `subscriptions` table.
5. **Ask Kineo**: `supabase functions deploy ask-kineo` and set secrets `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`.
6. **Remove the OTP hint** (shown only in demo mode) and add real Terms / Privacy URLs.
7. **Build**: `npx eas-cli@latest build --profile development` (dev client for native modules), then `--profile production` and `eas submit`.
   Change `com.kineo.app` in `app.json` to your real bundle id first.

## Commands

```bash
npx tsc --noEmit        # typecheck
npx expo start --clear  # clear bundler cache
```
