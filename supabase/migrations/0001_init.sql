-- Kineo v1 schema (Supabase / Postgres)
-- Run with: supabase db push   (or paste into the SQL editor)

create extension if not exists "pgcrypto";

-- Gyms -----------------------------------------------------------------
create table public.gyms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  area text not null,
  grading text not null check (grading in ('v','color','circuit')),
  colors text[],                       -- 'color' gyms: ordered easiest -> hardest
  created_by uuid references auth.users on delete set null,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

-- Profiles ---------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  nickname text check (char_length(nickname) <= 20),
  gender text check (gender in ('m','f','x')),
  dob date,
  avatar jsonb not null default '{}'::jsonb,
  life_activity text check (life_activity in ('desk','mix','active')),
  life_freq text check (life_freq in ('0','12','34','5')),
  life_goals text[] not null default '{}',
  home_gym_id uuid references public.gyms on delete set null,
  sports text[] not null default '{climb}',
  current_sport text not null default 'climb',
  settings jsonb not null default '{"pub":true,"hideBoard":false,"autoShare":true,"theme":"dark","lang":"th"}'::jsonb,
  created_at timestamptz not null default now(),
  constraint age_13_plus check (dob is null or dob <= (current_date - interval '13 years'))
);

-- Health data is PDPA "sensitive": separate table, owner-only, explicit consent timestamp.
create table public.health_info (
  user_id uuid primary key references auth.users on delete cascade,
  status text not null check (status in ('no','yes','skip')),
  note text check (char_length(note) <= 200),
  consent_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint consent_required check (status <> 'yes' or consent_at is not null)
);

-- Routes (one logged climb = one post) -----------------------------------
create table public.routes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  gym_id uuid not null references public.gyms on delete restrict,
  sport text not null default 'climb',
  grade int not null,                   -- V 0..10 | color index | circuit 0..12, 13=Special, 14=Project
  hold_color text not null,
  styles text[] not null check (array_length(styles,1) between 1 and 3),
  hold_types text[] not null default '{}',
  status text not null check (status in ('sent','flash','project')),
  attempts int not null default 1 check (attempts >= 1),
  note text,
  shared boolean not null default true,
  created_at timestamptz not null default now()
);
create index routes_user_created on public.routes (user_id, created_at desc);
create index routes_feed on public.routes (gym_id, created_at desc) where shared;

create table public.cheers (
  route_id uuid references public.routes on delete cascade,
  user_id uuid references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (route_id, user_id)
);

create table public.comments (           -- v2
  id uuid primary key default gen_random_uuid(),
  route_id uuid not null references public.routes on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  body text not null check (char_length(body) <= 500),
  created_at timestamptz not null default now()
);

create table public.sport_waitlist (
  user_id uuid references auth.users on delete cascade,
  sport text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, sport)
);

-- Mirrors RevenueCat (via webhook) so the server can check Pro.
create table public.subscriptions (
  user_id uuid primary key references auth.users on delete cascade,
  entitlement text not null default 'pro',
  product_id text,
  is_active boolean not null default false,
  period_type text,                     -- 'trial' | 'normal'
  expires_at timestamptz,
  updated_at timestamptz not null default now()
);

create table public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

-- Row Level Security ---------------------------------------------------------
alter table public.gyms enable row level security;
alter table public.profiles enable row level security;
alter table public.health_info enable row level security;
alter table public.routes enable row level security;
alter table public.cheers enable row level security;
alter table public.comments enable row level security;
alter table public.sport_waitlist enable row level security;
alter table public.subscriptions enable row level security;
alter table public.ai_messages enable row level security;

create policy "gyms readable" on public.gyms for select using (approved or created_by = auth.uid());
create policy "gyms insert own" on public.gyms for insert with check (created_by = auth.uid());

create policy "profiles self all" on public.profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles public read" on public.profiles for select using ((settings->>'pub')::boolean);

create policy "health owner only" on public.health_info for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "routes owner all" on public.routes for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "routes shared read" on public.routes for select using (
  shared and exists (select 1 from public.profiles p where p.id = routes.user_id and (p.settings->>'pub')::boolean)
);

create policy "cheers read" on public.cheers for select using (true);
create policy "cheers own" on public.cheers for insert with check (user_id = auth.uid());
create policy "cheers delete own" on public.cheers for delete using (user_id = auth.uid());

create policy "comments read" on public.comments for select using (true);
create policy "comments own" on public.comments for insert with check (user_id = auth.uid());

create policy "waitlist own" on public.sport_waitlist for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "subs read own" on public.subscriptions for select using (user_id = auth.uid());   -- writes only via service role (webhook)
create policy "ai own read" on public.ai_messages for select using (user_id = auth.uid());       -- writes only via edge function

-- Monthly leaderboard (sent = 10 pts, flash = 15 pts, + grade bonus). Tune as needed.
create or replace view public.leaderboard_month as
select r.user_id, r.gym_id,
       sum(case r.status when 'flash' then 15 when 'sent' then 10 else 0 end + greatest(r.grade,0)) as points,
       count(*) filter (where r.status in ('sent','flash')) as tops,
       count(*) filter (where r.status = 'flash') as flashes
from public.routes r
join public.profiles p on p.id = r.user_id and not coalesce((p.settings->>'hideBoard')::boolean, false)
where r.created_at >= date_trunc('month', now())
group by r.user_id, r.gym_id;

-- Seed gyms (sample)
insert into public.gyms (name, area, grading, colors, approved) values
  ('Boulder Barn', 'ลาดพร้าว, กรุงเทพฯ', 'v', null, true),
  ('Crux Hub', 'อารีย์, กรุงเทพฯ', 'circuit', null, true),
  ('หินผา Bouldering', 'บางนา, กรุงเทพฯ', 'color', '{yellow,green,blue,red,purple,black}', true);
