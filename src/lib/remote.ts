/**
 * Supabase data access (real mode). Everything here is only called when Supabase is configured
 * (REMOTE = true). Contract: /Shared/Kineo/specs/supabase-public.md (0001 + migrations 0002-0005).
 * Rule: never read other users' rows from `profiles`; use `public_profile` / RPCs only.
 */
import type { AvatarCfg } from '@/components/Avatar';
import type { Gym, Post, Route } from './data';
import { DEMO_MODE, supabase } from './supabase';
import type { Profile } from './store';

export const REMOTE = !DEMO_MODE;
export type Res<T = void> = { ok: boolean; error?: string; data?: T };

const sb = () => { if (!supabase) throw new Error('no_supabase'); return supabase; };
const fail = (e: unknown): Res<never> => ({ ok: false, error: (e as { message?: string })?.message ?? String(e) });
export const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

/* ---------- mappers ---------- */
type RouteRow = {
  id: string; user_id: string; gym_id: string; grade: number; hold_color: string | null; styles: string[]; hold_types: string[];
  status: Route['status']; attempts: number; note: string | null; shared: boolean; created_at: string;
};
const toRoute = (r: RouteRow): Route => ({
  id: r.id, gymId: r.gym_id, grade: r.grade, hold: r.hold_color ?? 'yellow', styles: r.styles ?? [], holdTypes: r.hold_types ?? [],
  status: r.status, attempts: r.attempts, clips: 0, note: r.note ?? '', shared: !!r.shared, createdAt: new Date(r.created_at).getTime(),
});
type GymRow = { id: string; name: string; area: string | null; grading: Gym['grading']; colors: string[] | null };
const toGym = (g: GymRow): Gym => ({ id: g.id, name: g.name, area: g.area ?? '', grading: g.grading, colors: g.colors ?? undefined, routes: 0 });

export async function currentUserId(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

/* ---------- auth ---------- */
export async function signInPassword(email: string, password: string): Promise<Res> {
  try {
    const { error } = await sb().auth.signInWithPassword({ email, password });
    return error ? fail(error) : { ok: true };
  } catch (e) { return fail(e); }
}

/* ---------- gyms ---------- */
export async function fetchGyms(): Promise<Gym[]> {
  const { data, error } = await sb().from('gyms').select('id,name,area,grading,colors').order('name');
  if (error) throw error;
  return (data as GymRow[]).map(toGym);
}
export async function createGym(g: { name: string; area: string; grading: Gym['grading']; colors?: string[] }): Promise<Res<Gym>> {
  try {
    const uid = await currentUserId();
    const { data, error } = await sb().from('gyms').insert({ name: g.name, area: g.area, grading: g.grading, colors: g.colors ?? null, created_by: uid })
      .select('id,name,area,grading,colors').single();
    return error ? fail(error) : { ok: true, data: toGym(data as GymRow) };
  } catch (e) { return fail(e); }
}

/* ---------- profile + health ---------- */
export type Settings = { theme: 'dark' | 'light' | 'system'; lang: 'th' | 'en'; pub: boolean; hideBoard: boolean; autoShare: boolean };
export type MeRow = { profile: Partial<Profile>; settings: Settings | null; onboarded: boolean };

export async function fetchMe(uid: string): Promise<MeRow> {
  const [{ data: p, error }, { data: h }] = await Promise.all([
    sb().from('profiles').select('*').eq('id', uid).maybeSingle(),
    sb().from('health_info').select('*').eq('user_id', uid).maybeSingle(),
  ]);
  if (error) throw error;
  const profile: Partial<Profile> = {};
  if (p) {
    profile.nickname = p.nickname ?? '';
    profile.gender = p.gender ?? null;
    profile.dob = p.dob ?? null;
    if (p.avatar && Object.keys(p.avatar).length) profile.avatar = p.avatar as AvatarCfg;
    profile.lifeAct = p.life_activity ?? null;
    profile.lifeFreq = p.life_freq ?? null;
    profile.lifeGoals = p.life_goals ?? [];
    profile.homeGymId = p.home_gym_id ?? '';
  }
  if (h) {
    profile.health = h.status;
    profile.healthNote = h.note ?? '';
    profile.healthConsentAt = h.consent_at ? new Date(h.consent_at).getTime() : null;
  }
  return { profile, settings: (p?.settings as Settings) ?? null, onboarded: !!p?.onboarded_at };
}

export async function saveMe(uid: string, profile: Profile, settings: Settings, opts: { onboarded?: boolean } = {}): Promise<Res> {
  try {
    const row: Record<string, unknown> = {
      nickname: profile.nickname.trim() || null, gender: profile.gender, dob: profile.dob, avatar: profile.avatar,
      life_activity: profile.lifeAct, life_freq: profile.lifeFreq, life_goals: profile.lifeGoals,
      settings,
    };
    if (isUuid(profile.homeGymId)) row.home_gym_id = profile.homeGymId;
    if (opts.onboarded) row.onboarded_at = new Date().toISOString();
    const { error } = await sb().from('profiles').update(row).eq('id', uid);
    if (error) return fail(error);
    if (profile.health) {
      const yes = profile.health === 'yes' && !!profile.healthConsentAt;
      const { error: e2 } = await sb().from('health_info').upsert({
        user_id: uid, status: profile.health === 'yes' && !yes ? 'skip' : profile.health,
        note: yes ? profile.healthNote.trim() || null : null,
        consent_at: yes ? new Date(profile.healthConsentAt as number).toISOString() : null,
      });
      if (e2) return fail(e2);
    }
    return { ok: true };
  } catch (e) { return fail(e); }
}

/* ---------- routes ---------- */
export async function fetchMyRoutes(uid: string): Promise<Route[]> {
  const { data, error } = await sb().from('routes').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(500);
  if (error) throw error;
  return (data as RouteRow[]).map(toRoute);
}
export async function createRoute(r: Omit<Route, 'id' | 'createdAt' | 'clips'>): Promise<Res<Route>> {
  try {
    const uid = await currentUserId();
    if (!uid) return { ok: false, error: 'not_signed_in' };
    const { data, error } = await sb().from('routes').insert({
      user_id: uid, gym_id: r.gymId, grade: r.grade, hold_color: r.hold, styles: r.styles, hold_types: r.holdTypes,
      status: r.status, attempts: Math.min(99, r.status === 'flash' ? 1 : r.attempts), note: r.note.slice(0, 500) || null, shared: r.shared,
    }).select('*').single();
    return error ? fail(error) : { ok: true, data: toRoute(data as RouteRow) };
  } catch (e) { return fail(e); }
}
export async function patchRoute(id: string, p: Partial<Route>): Promise<Res> {
  try {
    const row: Record<string, unknown> = {};
    if (p.attempts !== undefined) row.attempts = Math.min(99, p.attempts);
    if (p.status !== undefined) row.status = p.status;
    if (p.shared !== undefined) row.shared = p.shared;
    if (p.note !== undefined) row.note = p.note.slice(0, 500) || null;
    const { error } = await sb().from('routes').update(row).eq('id', id);
    return error ? fail(error) : { ok: true };
  } catch (e) { return fail(e); }
}

/* ---------- feed ---------- */
export type Author = { name: string; av: AvatarCfg };
export type Feed = { posts: Post[]; authors: Record<string, Author>; cheered: Record<string, boolean> };

export async function fetchFeed(uid: string): Promise<Feed> {
  const { data, error } = await sb().from('routes').select('*').eq('shared', true).neq('user_id', uid).order('created_at', { ascending: false }).limit(50);
  if (error) throw error;
  const rows = data as RouteRow[];
  if (rows.length === 0) return { posts: [], authors: {}, cheered: {} };
  const ids = rows.map((r) => r.id);
  const userIds = [...new Set(rows.map((r) => r.user_id))];
  const [{ data: prof }, { data: ch }] = await Promise.all([
    sb().from('public_profile').select('id,nickname,avatar').in('id', userIds),
    sb().from('cheers').select('route_id,user_id').in('route_id', ids),
  ]);
  const authors: Record<string, Author> = {};
  (prof ?? []).forEach((p: { id: string; nickname: string; avatar: AvatarCfg }) => { authors[p.id] = { name: p.nickname, av: p.avatar }; });
  const counts: Record<string, number> = {};
  const cheered: Record<string, boolean> = {};
  (ch ?? []).forEach((c: { route_id: string; user_id: string }) => {
    if (c.user_id === uid) cheered[c.route_id] = true; else counts[c.route_id] = (counts[c.route_id] ?? 0) + 1;
  });
  const posts: Post[] = rows.filter((r) => authors[r.user_id]).map((r) => ({ ...toRoute(r), userId: r.user_id, comments: [], cheers: counts[r.id] ?? 0 }));
  return { posts, authors, cheered };
}
export async function setCheer(routeId: string, on: boolean): Promise<Res> {
  try {
    const uid = await currentUserId();
    if (!uid) return { ok: false, error: 'not_signed_in' };
    const q = on
      ? await sb().from('cheers').insert({ route_id: routeId, user_id: uid })
      : await sb().from('cheers').delete().eq('route_id', routeId).eq('user_id', uid);
    return q.error ? fail(q.error) : { ok: true };
  } catch (e) { return fail(e); }
}

/* ---------- moderation ---------- */
export async function fetchBlocks(): Promise<{ ids: string[]; authors: Record<string, Author> }> {
  const { data, error } = await sb().rpc('my_blocks');
  if (error) throw error;
  const authors: Record<string, Author> = {};
  const ids = (data as { user_id: string; nickname: string; avatar: AvatarCfg }[]).map((b) => { authors[b.user_id] = { name: b.nickname, av: b.avatar }; return b.user_id; });
  return { ids, authors };
}
export async function reportRoute(routeId: string, reason: string, note?: string): Promise<Res> {
  try { const { error } = await sb().rpc('report_route', { p_route_id: routeId, p_reason: reason, p_note: note ?? null }); return error ? fail(error) : { ok: true }; } catch (e) { return fail(e); }
}
export async function blockRemote(target: string): Promise<Res> {
  try { const { error } = await sb().rpc('block_user', { p_target: target }); return error ? fail(error) : { ok: true }; } catch (e) { return fail(e); }
}
export async function unblockRemote(target: string): Promise<Res> {
  try { const { error } = await sb().rpc('unblock_user', { p_target: target }); return error ? fail(error) : { ok: true }; } catch (e) { return fail(e); }
}

/* ---------- delete account (Edge Function, needs sign-in within 10 min) ---------- */
export async function deleteAccountRemote(): Promise<Res> {
  try {
    const { data, error } = await sb().functions.invoke('delete-account', { method: 'POST', body: { confirm: 'DELETE' } });
    if (error) {
      const status = (error as { context?: { status?: number } }).context?.status;
      return { ok: false, error: status === 401 ? 'reauth_required' : error.message };
    }
    void data;
    return { ok: true };
  } catch (e) { return fail(e); }
}
