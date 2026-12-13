# Kineo — notes for Claude Code

Read `docs/HANDOFF.md` (product spec) and `README.md` (layout + go-live checklist) first.
Also follow `AGENTS.md` (Expo SDK 58 rules: use `npx expo install`, Expo Router in `src/app`, check versioned docs).

## Conventions
- Expo SDK 58, Expo Router (`src/app`), TypeScript strict, path alias `@/` → `src/`.
- UI text only through `useT()` keys in `src/lib/i18n.ts` — add **both** `en` and `th` strings.
- Text via `<Txt>` (picks Mitr (rounded Thai companion to Nunito, one weight lighter) for Thai UI, Nunito for English; `brand` forces Nunito for numbers/wordmark).
- Colours only from `useTheme().c` (dark is default). Don't hard-code new colours except brand blue `#2265C2`, yellow `#FFC431`, navy `#083A77`.
- State in `src/lib/store.ts` (zustand, persisted). Demo mode when `EXPO_PUBLIC_SUPABASE_URL` is empty.
- Grades: V 0–10 · color = index into `gym.colors` · circuit 0–12 (+13 Special, 14 Project) — see `CIRCUIT` in `src/lib/data.ts`.
- Pro gates: Ask Kineo, profile Month/Year/All. Check `useApp(s => s.isPro)` (later: RevenueCat entitlement `pro`).
- Health data is PDPA-sensitive: owner-only, explicit consent timestamp, deletable in Settings, never sent to other users.
- Never put API keys in the app — the Claude API is called only from `supabase/functions/ask-kineo`.

## Next tasks (in order)
1. Supabase wiring for profiles / routes / cheers / gyms (replace mock data in store).
2. Real OTP + Google/Apple sign-in (dev build).
3. RevenueCat purchases + webhook → `subscriptions`.
4. Deploy `ask-kineo`; schedule the trial-ending reminder (day 5) via expo-notifications.
5. v2: clip upload (Supabase Storage), comments, other sports.

## Brand book v1 (Dec 2026)
- Colours: Kineo Blue #2265C2, Spark Yellow #FFC431, Deep Navy #083A77, Earth Brown #8B5E3C (support only), icon blue #1555A8 — see `Brand` in `src/lib/theme.ts`.
- Type: Nunito (rounded) for Latin/brand; Mitr for Thai.
- Logo: `<Wordmark />` = lowercase "kineo", Nunito Black, Earth Brown dot on the i.
- Mascot v1 in `src/components/Fox.tsx` (paths traced from the brand book in `foxPaths.ts`): `Fox` (sit/wave), `FoxPeek`, `FoxClimb`, `FoxIcon`. On blue backgrounds pass `edge` for a sticker outline.
