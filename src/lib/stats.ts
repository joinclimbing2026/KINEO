import type { Gym, Route } from './data';

export type Period = 'week' | 'month' | 'year' | 'all';
export type PeriodStats = {
  tops: number;
  flash: number;
  days: number;
  best: Route | null;
  /** delta vs previous period; null when not comparable ("all") */
  d: { tops: string; flash: string; days: string } | null;
};

/** [start, end) of the period containing `now`; week starts Monday (local time). */
export function periodRange(p: Period, now = new Date()): [number, number] {
  const y = now.getFullYear(), m = now.getMonth();
  if (p === 'all') return [0, Infinity];
  if (p === 'year') return [new Date(y, 0, 1).getTime(), new Date(y + 1, 0, 1).getTime()];
  if (p === 'month') return [new Date(y, m, 1).getTime(), new Date(y, m + 1, 1).getTime()];
  const dow = (now.getDay() + 6) % 7; // Mon=0
  const s = new Date(y, m, now.getDate() - dow);
  return [s.getTime(), new Date(s.getFullYear(), s.getMonth(), s.getDate() + 7).getTime()];
}

function previousRange(p: Period, now: Date): [number, number] {
  const [s] = periodRange(p, now);
  const prev = new Date(s - 1); // last ms of previous period
  return periodRange(p, prev);
}

const dayKey = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
const isTop = (r: Route) => r.status === 'sent' || r.status === 'flash';

function agg(routes: Route[], [s, e]: [number, number]) {
  const inR = routes.filter((r) => r.createdAt >= s && r.createdAt < e);
  const tops = inR.filter(isTop);
  let best: Route | null = null;
  for (const r of tops) if (!best || r.grade > best.grade) best = r;
  return {
    tops: tops.length,
    flash: inR.filter((r) => r.status === 'flash').length,
    days: new Set(inR.map((r) => dayKey(r.createdAt))).size,
    best,
  };
}

const delta = (a: number, b: number) => (a === b ? '=' : a > b ? `+${a - b}` : `${a - b}`);

export function computeStats(routes: Route[], p: Period, now = new Date()): PeriodStats {
  const cur = agg(routes, periodRange(p, now));
  if (p === 'all') return { ...cur, d: null };
  const prev = agg(routes, previousRange(p, now));
  return { ...cur, d: { tops: delta(cur.tops, prev.tops), flash: delta(cur.flash, prev.flash), days: delta(cur.days, prev.days) } };
}

/** Style usage counts over tops+attempts logged in the period (all logged routes). */
export function styleCounts(routes: Route[], p: Period, now = new Date()): Record<string, number> {
  const [s, e] = periodRange(p, now);
  const c: Record<string, number> = {};
  routes.filter((r) => r.createdAt >= s && r.createdAt < e).forEach((r) => r.styles.forEach((x) => { c[x] = (c[x] ?? 0) + 1; }));
  return c;
}

export function topStyle(counts: Record<string, number>): string {
  let k = '', n = 0;
  for (const [s, v] of Object.entries(counts)) if (v > n) { k = s; n = v; }
  return k;
}
export type { Gym };
