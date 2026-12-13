# Kineo — Developer Handoff (v1 / MVP)

> **สำหรับ Claude Code:** ไฟล์นี้คือสเปกหลักของแอป Kineo ที่ออกแบบเสร็จแล้วใน prototype
> อ่านไฟล์นี้ก่อน แล้วดูภาพใน `screens/` และโค้ดดีไซน์ใน `design/` ประกอบ
> เป้าหมาย: สร้างแอปมือถือจริง (iOS + Android) ขึ้น App Store / Google Play แบบมี subscription

---

## 1. Product in one paragraph

**Kineo** ("Every move counts") is a multi-sport workout logging app. **Climbing (indoor bouldering/top rope/lead) is the only sport in v1.** Users log every route they climb (grade, hold color, style, attempts, sent/flash/project), see weekly progress, share to a community feed, and can subscribe to **Kineo Pro** for an AI coach ("Ask Kineo") and long-range stats. Brand: blue `#2265C2`, yellow `#FFC431`, navy `#083A77`, white; geometric fox mascot. **Dark mode is the default theme.** UI ships in **Thai and English** (TH/EN toggle).

## 2. What's in this folder

| Path | What it is |
|---|---|
| `HANDOFF.md` | This spec |
| `screens/th/*.png`, `screens/en/*.png` | 25 key screens, dark mode, numbered in flow order (TH and EN) |
| `prototype/kineo-prototype.html` | Single-file clickable prototype — open in a browser, works offline. OTP code is `123456` |
| `design/Main.dc.html` | Full app prototype, **Thai copy**. HTML template + a `class Component` with all logic in `renderVals()` |
| `design/MainEN.dc.html` | Same, **English copy** — use as the EN string source |
| `design/KineoFox.dc.html` | Fox mascot as SVG (poses: `sit`, `wave`, `climb`; `variant="icon"`; geometric traced paths in `GP`) |
| `design/Avatar.dc.html` | Flat avatar renderer (skin/body/hair/clothes/hat/glasses/poses) |
| `design/support.js` | Runtime for the `.dc.html` files (only needed to open them in a browser) |

**How to read `.dc.html`:** markup inside `<x-dc>` uses `{{ hole }}` placeholders, `<sc-if value>` (conditional), `<sc-for list as>` (loop), `<dc-import name>` (child component). All state, copy and behaviour lives in the `<script type="text/x-dc">` class. **Treat it as the reference implementation for layout, copy, states and validation — re-implement natively, don't port the runtime.**

Live design canvas (all screens, TH/EN pages, light-mode comparison row): https://claude.ai/artifact/6MmbFDgnabx3cSEnvx1Ymd

## 3. Recommended stack

- **App:** Expo (React Native, TypeScript), Expo Router. `react-native-svg` for mascot/avatar/icons.
- **Backend:** Supabase — Auth (phone OTP, Google, Apple), Postgres + RLS, Storage (clips, later), Edge Functions.
- **Subscriptions:** RevenueCat (App Store + Play billing, free trial, restore, entitlement checks).
- **AI (Ask Kineo):** Claude API called **only from a Supabase Edge Function** (never ship an API key in the app). Context = the user's recent routes/stats.
- **i18n:** key-based strings, TH + EN, copy taken from `Main.dc.html` / `MainEN.dc.html`.
- **Fonts:** Nunito (Latin/numbers, 400–900) + Mitr (rounded Thai companion to Nunito, one weight lighter) (400–700) via `expo-font`.

## 4. v1 scope

**In v1**
1. Splash (brand) → Login: phone OTP, Google, Apple (+ Terms/Privacy consent)
2. Onboarding: About you → Avatar → Lifestyle → Health → Pick sport → Climbing intro splash → Home gym → first log
3. Log route (V-scale / color / **circuit** gyms)
4. Home with two tabs: **Community** (default) and **Me**
5. Route detail (+1 attempt, mark sent)
6. Profile with weekly stats (month/year/all = Pro)
7. Leaderboard (per gym, monthly)
8. Settings: membership card, my info, privacy toggles, theme (dark default), home gym, delete all data (TH/EN toggle lives on the login screen in the prototype — also add it to Settings)
9. Sport switcher (climbing active, other sports "coming soon" + notify me)
10. Kineo Pro paywall, purchase success, manage/restore
11. Ask Kineo AI chat (Pro)
12. Celebrations (sent / flash / project)

**Defer to v2** (present in prototype, build later): video clips upload/playback, comments on posts, report flow, other users' profiles, gym add-requests moderation, other sports, NFC hold keychain.

## 5. Screens (prototype screen id → purpose)

Screen ids match `goScreen()` in `Main.dc.html` and the PNG names.

| # | id | Notes |
|---|---|---|
| 01 | `splash` | Fox waves, "kineo / EVERY MOVE COUNTS", brand dots loader. ~2.6s, tap to skip |
| 02 | `signup` | Phone (+66) → Get OTP; Google; Apple; Terms & Privacy links. Language toggle top-right |
| 03 | `otp-code` | 6-digit OTP, resend countdown 30s, error state (`otp-error`). **Remove the dev hint "OTP 123456" before release** (`otpHint: true` in prototype) |
| 04 | `nickname` (=about) | Nickname (≤20 chars, suggestions), gender **Male / Female / Prefer not to say** (sets default avatar hair; fully editable later), date of birth (date picker, **13+ only**) |
| 05 | `onb-avatar` | Avatar builder: tabs Body/Head/Clothes/Gear/Extras, skin tones, build, poses; Random; Skip (randomizes) |
| 06 | `lifestyle` | Activity level (radio: mostly sitting / somewhat active / very active), workout days/week (chips: rarely, 1–2, 3–4, 5+), goals (multi-select). First two required |
| 07 | `health` | One question: health issues/injuries to watch? **No / Yes / Prefer not to say.** If Yes: optional note (≤200 chars) + **separate explicit consent checkbox (PDPA sensitive data) required**. Footnote: private, not medical advice |
| 08 | `pick-sport` | Card list; v1 shows **Climbing only** (pre-selected). "You can change or add more later in Settings" |
| 09 | `sport-intro` | Climbing intro splash: blue background, scrolling wall of holds, climbing fox, "Climbing — Every route counts", **3 color-cycling climbing holds as loader** (only here, not on main splash). ~2.8s, tap to skip. Show on first entry to a sport and when switching sport |
| 10 | `pick-gym` | Search gyms, list with grading system label, "+ Add a new gym" (name, area, grading system: V-scale / Colors (ordered) / Circuit) → "Log my first route" |
| 11 | `home` (Me tab) | Week card (total routes, sent · gym days, 7-day bar chart, today = yellow; tap → Profile), "Keep going" projects (slim rows, single **+1** action, tap row → route detail), "My posts" with filter **All / Shared / Private** (counts). Private posts show a lock pill and a **Share to feed** button instead of cheers/comments |
| 12 | `community` | Gym filter chips + feed of others' posts (avatar, gym · time, grade pill, status pill, styles, note, clip, Cheer, Beta chat) |
| 13 | `log` | Log sheet: clips (v2), gym chips, grade picker (V0–V10 or gym colors), hold color, style (1–3 from groups), hold types (optional), status Sent/Flash/Project, attempts stepper (flash locks to 1), note, share-to-feed toggle |
| 14 | `log-circuit` | Same sheet for a **circuit gym**: tag picker grouped in 4 tiers + Special/Project, hold color still selectable (see §7) |
| 15 | `route` | Route detail |
| 16 | `sport-switch` | Bottom sheet from the sport pill in the Home header: My sports (Climbing, checked) + Coming soon (Running, Weight training, Cycling, Swimming, Yoga) with **Notify me** toggles (store as demand signal) |
| 17 | `board` | Monthly leaderboard per gym, podium + list, my row pinned |
| 18 | `profile` | Avatar card, period chips **Week** / Month🔒 / Year🔒 / All🔒, stat tiles, style radar, strengths/weaknesses, etc. Default period = Week |
| 19 | `profile-locked` | Non-Pro on Month/Year/All: content blurred + lock card ("Unlock monthly stats" …) → paywall; "Stick with weekly for now" |
| 20 | `ai-chat` | Ask Kineo (PRO badge). Non-Pro: chat blurred + lock card → paywall / "Maybe later". Pro: chat with suggested questions; extra safety line when user reported a health issue |
| 21 | `pro` | Paywall (yearly selected): benefits, plan cards, trial timeline, CTA, legal copy, Restore / Terms / Privacy (`pro-monthly` = monthly selected) |
| 22 | `pro-done` | Purchase success |
| 23 | `settings` | Membership promo card (free) — `settings-pro` shows active subscription card |
| 25 | `cel-flash` | Celebration (also `cel-sent`, `cel-project`) |

Bottom nav: **Home · Leaderboard · (+) Log · Profile** (active tab = yellow pill with label) + floating **Ask Kineo** fox button to the right of the nav (small yellow star badge). The **+** opens the log sheet directly (only one sport in v1; when a 2nd sport exists, + should ask which sport first).

## 6. Data model (Supabase / Postgres sketch)

```sql
profiles (
  id uuid pk references auth.users,
  nickname text check (char_length(nickname) <= 20),
  gender text check (gender in ('m','f','x')),
  dob date,                          -- enforce age >= 13 at signup
  avatar jsonb,                      -- {skin, body, hair, hairColor, eyes, eyeColor, top, topColor, bottom, bottomColor, shoes, chalk, hat, hatColor, glasses, extra}
  life_activity text,                -- 'desk' | 'mix' | 'active'
  life_freq text,                    -- '0' | '12' | '34' | '5'
  life_goals text[],                 -- strong, skill, weight, stress, habit, friends
  health_status text,                -- 'no' | 'yes' | 'skip'
  health_note text,                  -- only if consented; deletable from Settings
  health_consent_at timestamptz,     -- PDPA explicit consent timestamp
  home_gym_id uuid references gyms,
  sports text[] default '{climb}',
  current_sport text default 'climb',
  settings jsonb,                    -- {pub, hide, auto, theme:'dark'|'light'|'system', lang:'th'|'en'}
  created_at timestamptz default now()
);

gyms (
  id uuid pk, name text, area text,
  grading text check (grading in ('v','color','circuit')),
  colors text[],                     -- for 'color' gyms, ordered easiest → hardest
  created_by uuid, approved bool default false
);

routes (                             -- one logged climb = one "post"
  id uuid pk, user_id uuid, gym_id uuid, sport text default 'climb',
  grade int,                         -- V: 0..10 | color: index into gym.colors | circuit: 0..12, 13=Special, 14=Project
  hold_color text,                   -- yellow|green|blue|red|purple|pink|orange|black|white
  styles text[],                     -- 1..3
  hold_types text[],
  status text check (status in ('sent','flash','project')),
  attempts int, note text,
  shared bool,                       -- false = private ("Only you"), can be published later
  created_at timestamptz default now()
);

cheers (route_id, user_id, primary key(route_id, user_id));
comments (id, route_id, user_id, body, created_at);           -- v2
sport_waitlist (user_id, sport, created_at);                   -- "Notify me"
ai_messages (id, user_id, role, content, created_at);          -- Pro only
```

RLS: users read/write their own rows; `routes` readable by others only when `shared = true` and the owner's profile is public; health fields never exposed to other users.

Pro entitlement comes from **RevenueCat** (`pro` entitlement). Mirror it server-side via RevenueCat webhook → `subscriptions` table, and check it in the Ask Kineo Edge Function.

## 7. Grading systems

- **V-scale:** V0–V10.
- **Colors (gym-defined):** gym picks ≥2 colors in order (easy → hard); the grade is the hold color.
- **Circuit (tag = difficulty, hold color chosen separately):** 13 tags, half-split tags are smaller in the picker and have a dashed inner ring like a sticker.

| idx | Tag | Tier | V hint |
|---|---|---|---|
| 0 | Red | Start here | VB |
| 1 | Red/Orange | Start here | |
| 2 | Orange | Start here | |
| 3 | Orange/Yellow | Start here | |
| 4 | Yellow | Fundamentals | |
| 5 | Yellow/Green | Fundamentals | |
| 6 | Green | Fundamentals | V3 |
| 7 | Green/Blue | Fundamentals | |
| 8 | Blue | Try hard | |
| 9 | Blue/Purple | Try hard | |
| 10 | Purple | Try hard | |
| 11 | Purple/Black | Try hard | |
| 12 | Black | For the brave | V7+ |
| 13 | Special (rainbow) | — | |
| 14 | Project | — | |

Tag colors: red `#E53935`, orange `#F2892E`, yellow `#F5E52E`, green `#5BB043`, blue `#3A8DF0`, purple `#5E3BB0`, black `#16161A`. Only show the 3 V hints above (they come from the gym's board) — don't invent others.

**Taxonomies**
- Styles: Wall angle — Slab, Vertical, Overhang, Roof · Wall features — Volumes, Arête, Dihedral · Movement — Power, Dynamic, Coordination, Compression, Mantle, Traverse
- Hold types: Crimp, Sloper, Pinch, Jug, Pocket
- Hold colors: yellow `#FFC83D`, green `#3CC98A`, blue `#4D8DFF`, red `#FF4D5E`, purple `#9C6BFF`, pink `#FF7EB3`, orange `#FF8A3D`, black `#2A2346`, white `#F4EEE6`
- Status pill colors (light): flash `#FFE08A`, sent `#CFE3FA`, project `#E8EEF6`

## 8. Kineo Pro (subscription)

| Plan | Price (TH) | Trial | Notes |
|---|---|---|---|
| Yearly | ฿790 / year (≈ ฿66/mo) | **7-day free trial** | Default selected, "Save 33%" badge |
| Monthly | ฿99 / month | none | "Cancel anytime" |

- **Pro unlocks:** Ask Kineo (AI chat), Profile stats for Month / Year / All time. (Free: everything else, weekly stats.)
- Suggested product ids: `kineo_pro_yearly`, `kineo_pro_monthly`; entitlement `pro`.
- **Show store prices from RevenueCat/StoreKit at runtime** — ฿ values above are design placeholders.
- Trial timeline on paywall: Today (unlock, ฿0) → Day 5 (reminder notification — schedule it!) → Day 7 (charged ฿790/yr, cancel before to pay nothing). Dates computed from today.
- Required paywall elements (both stores): price + period, auto-renew statement, **Restore purchases**, Terms of Use + Privacy Policy links, legal line: *"Payment is charged to your App Store or Google Play account at confirmation of purchase. Subscriptions renew automatically unless cancelled at least 24 hours before the end of the period. Manage or cancel in your store account settings."*
- Settings: free → promo card opens paywall; Pro → plan, renewal/trial-end date, "Active", **Manage subscription** (deep link to store) and **Restore purchases**.
- After purchase: success screen → all Pro locks disappear, PRO pill next to the name on Profile.

## 9. Design tokens

Dark is default. Theme options: Light / Dark / System.

| Token | Light | Dark |
|---|---|---|
| `bg` | `#F6F9FD` | `#071428` |
| `card` | `#FFFFFF` | `#0E2140` |
| `card2` | `#EAF1FA` | `#15305A` |
| `ink` | `#0B1B33` | `#F1F6FD` |
| `ink2` | `#5A6B85` | `#9FB3CF` |
| `line` | `#DCE5F2` | `#1D3963` |
| `pri` (primary) | `#2265C2` | `#2A7AD1` |
| `brand` (wordmark) | `#2265C2` | `#FFFFFF` |
| `link` | `#2265C2` | `#8EC3FF` |
| `sun` / accent | `#FFC431` | `#FFC431` |
| `red` (errors) | `#D64545` | `#D64545` |
| nav bar | `#083A77` | `#083A77` |

- Radius: cards 12–16, sheets 20 (top), buttons 12–14, pills 999.
- Type: Nunito 800–900 for headings/numbers, 500–700 body; Thai falls back to Mitr (rounded Thai companion to Nunito, one weight lighter).
- Motion: ease `cubic-bezier(.2,.8,.2,1)`; sheet slide-up 0.28s; screen rise 0.3s; respect **reduce motion** (stop mascot/loader animations).
- Mascot: use `design/KineoFox.dc.html` SVG paths. Geometric fox only shows white on the face/ears/chest (paths `inner`), so it works on dark backgrounds. Climb pose has a configurable `edge` outline color (white on the blue intro, card color on cards).
- Google/Apple sign-in buttons: use the **official brand assets/SDK buttons** (not drawn in the prototype).

## 10. Compliance checklist (store + PDPA)

- [ ] Health data: separate explicit consent, stored timestamp, delete from Settings, never public.
- [ ] Age gate 13+ (DOB).
- [ ] **In-app account deletion** (Apple requirement) — Settings → Delete all data.
- [ ] Privacy Policy + Terms web pages (linked from login and paywall).
- [ ] Remove OTP dev hint; real SMS provider for OTP (Supabase Auth + Twilio/MessageBird or a Thai SMS gateway).
- [ ] AI disclaimer in chat ("AI can make mistakes. Always check safety with gym staff.").
- [ ] Apple/Google developer accounts (organization account if selling as a company).

## 11. Suggested build order

1. Expo + Supabase skeleton, theme tokens (dark default), fonts, i18n TH/EN, bottom nav.
2. Auth (phone OTP, Google, Apple) + profile table + onboarding flow with validation.
3. Gyms + Log route (V / color / circuit) + routes table.
4. Home: Me tab (week card, projects, my posts + share/private) and Community feed + cheers.
5. Profile stats (weekly) + Leaderboard.
6. RevenueCat + paywall + Pro gating + Settings membership card.
7. Ask Kineo Edge Function (Claude API) + chat UI.
8. Sport switcher + waitlist, celebrations, polish, store assets, TestFlight / internal testing.

## 12. Open items / decisions still needed

- Real gym list and which gyms use Circuit grading (prototype uses "Crux Hub" as the circuit example).
- Final list of "coming soon" sports (prototype list is a placeholder).
- Final prices per market; Terms/Privacy URLs.
- Avatar system: keep the flat vector avatar (`design/Avatar.dc.html`) — port to react-native-svg.
- App name on stores / bundle id (canvas project is still titled "Climbr v3"; brand is **Kineo**).
