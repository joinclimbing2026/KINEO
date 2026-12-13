import type { AvatarCfg } from '@/components/Avatar';

export type Grading = 'v' | 'color' | 'circuit';
export type Status = 'sent' | 'flash' | 'project';

export type Gym = { id: string; name: string; area: string; grading: Grading; colors?: string[]; routes: number };

export type Route = {
  id: string;
  gymId: string;
  grade: number; // V: 0..10 | color: index into gym.colors | circuit: 0..12, 13 = Special, 14 = Project
  hold: string;
  styles: string[];
  holdTypes: string[];
  status: Status;
  attempts: number;
  clips: number;
  note: string;
  shared: boolean;
  createdAt: number; // epoch ms
  cheers?: number;
};

export type Comment = { userId: string; text: string };
export type Post = Route & { userId: string; comments: Comment[] };

export type User = {
  id: string; name: string; gymId: string; av: AvatarCfg;
  points: number; tops: number; flash: number; max: string;
};

/* ---------- Circuit grading ---------- */
const CC = { r: '#E53935', o: '#F2892E', y: '#F5E52E', g: '#5BB043', b: '#3A8DF0', p: '#5E3BB0', k: '#16161A' };
type CK = keyof typeof CC;
const SEQ: CK[][] = [['r'], ['r', 'o'], ['o'], ['o', 'y'], ['y'], ['y', 'g'], ['g'], ['g', 'b'], ['b'], ['b', 'p'], ['p'], ['p', 'k'], ['k']];
const V_HINT: Record<number, string> = { 0: 'VB', 6: 'V3', 12: 'V7+' };
export type CircuitTag = { i: number; colors: string[]; half: boolean; v: string; ink: string; special?: boolean; project?: boolean };
export const CIRCUIT: CircuitTag[] = [
  ...SEQ.map((c, i) => ({
    i, colors: c.map((k) => CC[k]), half: c.length > 1, v: V_HINT[i] ?? '',
    ink: c.length === 1 && (c[0] === 'y' || c[0] === 'o') ? '#3A2A00' : '#FFFFFF',
  })),
  { i: 13, colors: [CC.r, CC.o, CC.y, CC.g, CC.b, CC.p, CC.k], half: false, v: '', ink: '#FFFFFF', special: true },
  { i: 14, colors: ['#FFFFFF'], half: false, v: '', ink: '#083A77', project: true },
];
/** [tier name key, first index, last index] */
export const CIRCUIT_TIERS: [string, number, number][] = [['tierStart', 0, 3], ['tierFund', 4, 7], ['tierTry', 8, 11], ['tierBrave', 12, 12]];

export const STYLE_GROUPS: [string, string[]][] = [
  ['wallAngle', ['Slab', 'Vertical', 'Overhang', 'Roof']],
  ['wallFeature', ['Volumes', 'Arête', 'Dihedral']],
  ['movement', ['Power', 'Dynamic', 'Coordination', 'Compression', 'Mantle', 'Traverse']],
];
export const HOLD_TYPES = ['Crimp', 'Sloper', 'Pinch', 'Jug', 'Pocket'];

/* ---------- Mock data (replace with Supabase) ---------- */
const A = (p: Partial<AvatarCfg>): AvatarCfg => ({ ...DEFAULT_AVATAR, ...p });
export const DEFAULT_AVATAR: AvatarCfg = {
  skin: 1, body: 'reg', hair: 'short', hairColor: '#6B3E26', eyes: 'round', eyeColor: '#3B7BE0', top: 'hoodie',
  topColor: '#FFC83D', bottom: 'shorts', bottomColor: '#2E2A55', shoes: '#FF6A3D', chalk: '#3CC98A',
  hat: 'headband', hatColor: '#FF4D5E', glasses: 'none', extra: 'none',
};

export const GYMS: Gym[] = [
  { id: 'bb', name: 'Boulder Barn', area: 'ลาดพร้าว, กรุงเทพฯ', grading: 'v', routes: 46 },
  { id: 'ch', name: 'Crux Hub', area: 'อารีย์, กรุงเทพฯ', grading: 'circuit', routes: 8 },
  { id: 'hp', name: 'หินผา Bouldering', area: 'บางนา, กรุงเทพฯ', grading: 'color', colors: ['yellow', 'green', 'blue', 'red', 'purple', 'black'], routes: 3 },
  { id: 'cu', name: 'Chalk Up', area: 'เมือง, เชียงใหม่', grading: 'v', routes: 0 },
  { id: 'sm', name: 'Smear Lab', area: 'ปากเกร็ด, นนทบุรี', grading: 'v', routes: 0 },
];

export const USERS: Record<string, User> = {
  u1: { id: 'u1', name: 'Mint', gymId: 'bb', av: A({ skin: 0, hair: 'bob', hairColor: '#2B2340', top: 'tee', topColor: '#9C6BFF', hat: 'beanie', hatColor: '#9C6BFF', glasses: 'round' }), points: 520, tops: 34, flash: 8, max: 'V7' },
  u2: { id: 'u2', name: 'Boss', gymId: 'bb', av: A({ skin: 2, hair: 'spiky', hairColor: '#1E1A2E', top: 'jacket', topColor: '#4D8DFF', hat: 'cap', hatColor: '#4D8DFF' }), points: 465, tops: 30, flash: 6, max: 'V6' },
  u3: { id: 'u3', name: 'Prae', gymId: 'ch', av: A({ skin: 1, hair: 'bun', hairColor: '#C2552E', top: 'tank', topColor: '#3CC98A', hat: 'none', eyeColor: '#3CA36E' }), points: 410, tops: 27, flash: 4, max: 'V6' },
  u4: { id: 'u4', name: 'Oat', gymId: 'bb', av: A({ skin: 4, hair: 'curly', hairColor: '#1E1A2E', top: 'tee', topColor: '#FF8A3D', hat: 'none', glasses: 'square' }), points: 380, tops: 25, flash: 3, max: 'V5' },
  u5: { id: 'u5', name: 'June', gymId: 'bb', av: A({ skin: 0, hair: 'pony', hairColor: '#E0A21A', top: 'hoodie', topColor: '#FF7EB3', hat: 'none' }), points: 355, tops: 24, flash: 4, max: 'V5' },
  u6: { id: 'u6', name: 'Kong', gymId: 'bb', av: A({ skin: 3, hair: 'short', hairColor: '#1E1A2E', top: 'tank', topColor: '#3CC98A', hat: 'cap', hatColor: '#3CC98A' }), points: 340, tops: 20, flash: 2, max: 'V6' },
};

const H = 3600e3, D = 24 * H;
const now = Date.now();
export const SEED_ROUTES: Route[] = [
  { id: 'r1', gymId: 'bb', grade: 5, hold: 'red', styles: ['Overhang', 'Power'], holdTypes: ['Pinch'], status: 'project', attempts: 6, clips: 3, note: '', shared: true, createdAt: now - 2 * H },
  { id: 'r2', gymId: 'bb', grade: 4, hold: 'yellow', styles: ['Slab'], holdTypes: ['Sloper'], status: 'project', attempts: 3, clips: 1, note: '', shared: false, createdAt: now - D },
  { id: 'r3', gymId: 'bb', grade: 4, hold: 'blue', styles: ['Overhang', 'Dynamic'], holdTypes: ['Jug'], status: 'sent', attempts: 3, clips: 2, note: 'Finally stuck the final dyno', shared: true, createdAt: now - 3 * H, cheers: 5 },
  { id: 'r4', gymId: 'bb', grade: 3, hold: 'green', styles: ['Vertical', 'Coordination'], holdTypes: ['Crimp'], status: 'flash', attempts: 1, clips: 1, note: '', shared: true, createdAt: now - 4 * H, cheers: 3 },
  { id: 'r5', gymId: 'ch', grade: 10, hold: 'purple', styles: ['Roof', 'Compression'], holdTypes: ['Pinch', 'Sloper'], status: 'sent', attempts: 9, clips: 4, note: '3 weeks of projecting!', shared: true, createdAt: now - 2 * D, cheers: 12 },
  { id: 'r6', gymId: 'bb', grade: 2, hold: 'orange', styles: ['Slab', 'Mantle'], holdTypes: ['Crimp'], status: 'sent', attempts: 2, clips: 0, note: '', shared: false, createdAt: now - 5 * D },
];

export const SEED_POSTS: Post[] = [
  { id: 'p1', userId: 'u1', gymId: 'bb', grade: 6, hold: 'blue', status: 'flash', attempts: 1, styles: ['Overhang', 'Dynamic'], holdTypes: ['Jug'], note: 'First V6 flash — hands still shaking', clips: 1, cheers: 24, shared: true, createdAt: now - 12 * 60e3, comments: [{ userId: 'u2', text: 'Insane! Where did your right hand go at the start?' }, { userId: 'u1', text: 'Left pinch, then step on the volume first' }] },
  { id: 'p2', userId: 'u3', gymId: 'ch', grade: 4, hold: 'yellow', status: 'project', attempts: 5, styles: ['Slab'], holdTypes: ['Sloper'], note: 'Any beta for the middle section? Slipping every time', clips: 2, cheers: 6, shared: true, createdAt: now - H, comments: [{ userId: 'u4', text: 'Stay low and press your heel down' }] },
  { id: 'p3', userId: 'u2', gymId: 'bb', grade: 7, hold: 'red', status: 'sent', attempts: 7, styles: ['Roof', 'Power'], holdTypes: ['Pinch'], note: '', clips: 1, cheers: 18, shared: true, createdAt: now - 3 * H, comments: [] },
  { id: 'p4', userId: 'u5', gymId: 'bb', grade: 3, hold: 'green', status: 'sent', attempts: 2, styles: ['Traverse', 'Coordination'], holdTypes: ['Crimp'], note: 'Most fun warm-up in the gym', clips: 1, cheers: 9, shared: true, createdAt: now - D, comments: [] },
];

export const SPORTS_SOON = ['run', 'gym', 'bike', 'swim', 'yoga'] as const;
