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

// Calendar in the device timezone. If the device timezone cannot be read, fall back to Asia/Bangkok (UTC+7, no DST).
const BKK_OFFSET = 7 * 3600e3;
function deviceTzKnown(): boolean {
  try { return !!Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return false; }
}
let useDevice = deviceTzKnown();
/** Test hook: force the fallback calendar. */
export function _setTzFallback(fallback: boolean) { useDevice = !fallback; }
type YMD = { y: number; m: number; d: number; dow: number };
function ymd(t: number): YMD {
  if (useDevice) { const x = new Date(t); return { y: x.getFullYear(), m: x.getMonth(), d: x.getDate(), dow: x.getDay() }; }
  const x = new Date(t + BKK_OFFSET);
  return { y: x.getUTCFullYear(), m: x.getUTCMonth(), d: x.getUTCDate(), dow: x.getUTCDay() };
}
/** Local midnight of y-m-d (day may overflow/underflow, e.g. d = 0 or 32). */
function dayStart(y: number, m: number, d: number): number {
  return useDevice ? new Date(y, m, d).getTime() : Date.UTC(y, m, d) - BKK_OFFSET;
}
/** Monday=0 .. Sunday=6 in the device timezone. */
export function weekdayIndex(t: number): number { return (ymd(t).dow + 6) % 7; }

/** [start, end) of the period containing `now`; week = Monday 00:00 to Sunday 23:59 (device timezone, fallback Asia/Bangkok). */
export function periodRange(p: Period, now = new Date()): [number, number] {
  const { y, m, d } = ymd(now.getTime());
  if (p === 'all') return [0, Infinity];
  if (p === 'year') return [dayStart(y, 0, 1), dayStart(y + 1, 0, 1)];
  if (p === 'month') return [dayStart(y, m, 1), dayStart(y, m + 1, 1)];
  const dow = weekdayIndex(now.getTime());
  return [dayStart(y, m, d - dow), dayStart(y, m, d - dow + 7)];
}

function previousRange(p: Period, now: Date): [number, number] {
  const [s] = periodRange(p, now);
  const prev = new Date(s - 1); // last ms of previous period
  return periodRange(p, prev);
}

const dayKey = (t: number) => { const x = ymd(t); return `${x.y}-${x.m}-${x.d}`; };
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
