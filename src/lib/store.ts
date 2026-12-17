import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { translate } from './i18n';
import type { AvatarCfg } from '@/components/Avatar';
import { DEFAULT_AVATAR, GYMS, SEED_POSTS, SEED_ROUTES, type Gym, type Post, type Route } from './data';
import * as remote from './remote';
import { REMOTE } from './remote';

export type Gender = 'm' | 'f' | 'x';
export type Health = 'no' | 'yes' | 'skip';
export type Theme = 'dark' | 'light' | 'system';
export type Lang = 'th' | 'en';

export type Profile = {
  nickname: string;
  gender: Gender | null;
  dob: string | null; // YYYY-MM-DD
  avatar: AvatarCfg;
  lifeAct: string | null;
  lifeFreq: string | null;
  lifeGoals: string[];
  health: Health | null;
  healthNote: string;
  healthConsentAt: number | null;
  homeGymId: string;
  sport: 'climb';
};

type State = {
  hydrated: boolean;
  settings: { theme: Theme; lang: Lang; pub: boolean; hideBoard: boolean; autoShare: boolean };
  phone: string;
  email: string;
  authors: Record<string, remote.Author>; // feed authors + blocked users (real mode)
  blocked: string[]; // user ids I blocked
  reported: string[]; // post ids I reported (hidden for me)
  signedIn: boolean;
  onboarded: boolean;
  profile: Profile;
  gyms: Gym[];
  routes: Route[];
  posts: Post[];
  cheered: Record<string, boolean>;
  isPro: boolean;
  proPlan: 'year' | 'month' | null;
  proSince: number | null;
  notifySports: Record<string, boolean>;
  toast: string | null;
  // actions
  set: (p: Partial<State>) => void;
  setSettings: (p: Partial<State['settings']>) => void;
  setProfile: (p: Partial<Profile>) => void;
  addRoute: (r: Omit<Route, 'id' | 'createdAt' | 'clips'>) => Promise<{ ok: boolean; route?: Route; error?: string }>;
  updateRoute: (id: string, p: Partial<Route>) => void;
  /** Share an own route to the feed. With makePublic, pub=true and shared=true succeed or fail together. */
  shareRoute: (id: string, makePublic?: boolean) => Promise<boolean>;
  finishOnboarding: () => Promise<void>;
  toggleCheer: (postId: string) => void;
  blockUser: (userId: string) => void;
  unblockUser: (userId: string) => void;
  markReported: (postId: string) => void;
  addGym: (g: Omit<Gym, 'id' | 'routes'>) => Promise<string | null>;
  buyPro: (plan: 'year' | 'month') => void;
  showToast: (t: string) => void;
  resetAll: () => void;
};

const initialProfile: Profile = {
  nickname: '', gender: null, dob: null, avatar: DEFAULT_AVATAR, lifeAct: null, lifeFreq: null, lifeGoals: [],
  health: null, healthNote: '', healthConsentAt: null, homeGymId: REMOTE ? '' : 'bb', sport: 'climb',
};

const initial = {
  settings: { theme: 'dark' as Theme, lang: 'en' as Lang, pub: true, hideBoard: false, autoShare: true },
  phone: '', email: '', authors: {} as Record<string, remote.Author>, blocked: [] as string[], reported: [] as string[], signedIn: false, onboarded: false, profile: initialProfile,
  gyms: REMOTE ? ([] as Gym[]) : GYMS, routes: REMOTE ? ([] as Route[]) : SEED_ROUTES, posts: REMOTE ? ([] as Post[]) : SEED_POSTS, cheered: {} as Record<string, boolean>,
  isPro: false, proPlan: null, proSince: null, notifySports: {},
};

let toastTimer: ReturnType<typeof setTimeout> | undefined;
let saveTimer: ReturnType<typeof setTimeout> | undefined;
/** Debounced profile/settings write (real mode only). */
function scheduleSave(get: () => State) {
  if (!REMOTE) return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    const s = get();
    if (!s.signedIn) return;
    const uid = await remote.currentUserId();
    if (!uid) return;
    const r = await remote.saveMe(uid, s.profile, s.settings);
    if (!r.ok) get().showToast(translate(s.settings.lang, 'saveErr'));
  }, 700);
}

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      ...initial,
      hydrated: false,
      toast: null,
      set: (p) => set(p),
      setSettings: (p) => { set({ settings: { ...get().settings, ...p } }); scheduleSave(get); },
      setProfile: (p) => { set({ profile: { ...get().profile, ...p } }); scheduleSave(get); },
      finishOnboarding: async () => {
        set({ onboarded: true });
        if (!REMOTE) return;
        const uid = await remote.currentUserId();
        if (!uid) return;
        const r = await remote.saveMe(uid, get().profile, get().settings, { onboarded: true });
        if (!r.ok) get().showToast(translate(get().settings.lang, 'saveErr'));
      },
      addRoute: async (r) => {
        if (REMOTE) {
          const res = await remote.createRoute(r);
          if (!res.ok || !res.data) return { ok: false, error: res.error };
          set({ routes: [res.data, ...get().routes] });
          return { ok: true, route: res.data };
        }
        const route: Route = { ...r, id: 'u-' + Date.now(), clips: 0, createdAt: Date.now() };
        set({ routes: [route, ...get().routes] });
        return { ok: true, route };
      },
      updateRoute: (id, p) => {
        const prev = get().routes.find((x) => x.id === id);
        set({ routes: get().routes.map((r) => (r.id === id ? { ...r, ...p } : r)) });
        if (REMOTE) {
          void remote.patchRoute(id, p).then((res) => {
            if (!res.ok) { // roll back
              if (prev) set({ routes: get().routes.map((r) => (r.id === id ? prev : r)) });
              get().showToast(translate(get().settings.lang, 'saveErr'));
            }
          });
        }
      },
      shareRoute: async (id, makePublic = false) => {
        const st = get();
        const lang = st.settings.lang;
        if (!st.routes.some((x) => x.id === id)) return false;
        if (!st.settings.pub && !makePublic) return false; // never share silently while the profile is private
        const apply = () => {
          set({ routes: get().routes.map((r) => (r.id === id ? { ...r, shared: true } : r)), settings: makePublic ? { ...get().settings, pub: true } : get().settings });
        };
        if (!REMOTE) { apply(); return true; }
        const uid = await remote.currentUserId();
        if (!uid) { get().showToast(translate(lang, 'saveErr')); return false; }
        if (makePublic) {
          const a = await remote.saveMe(uid, st.profile, { ...st.settings, pub: true });
          if (!a.ok) { get().showToast(translate(lang, 'saveErr')); return false; }
        }
        const b = await remote.patchRoute(id, { shared: true });
        if (!b.ok) {
          if (makePublic) await remote.saveMe(uid, st.profile, st.settings); // roll back pub
          get().showToast(translate(lang, 'saveErr'));
          return false;
        }
        apply();
        return true;
      },
      toggleCheer: (postId) => {
        const on = !get().cheered[postId];
        set({ cheered: { ...get().cheered, [postId]: on } });
        if (REMOTE) {
          void remote.setCheer(postId, on).then((res) => {
            if (!res.ok) { set({ cheered: { ...get().cheered, [postId]: !on } }); get().showToast(translate(get().settings.lang, 'saveErr')); }
          });
        }
      },
      blockUser: (userId) => set({ blocked: get().blocked.includes(userId) ? get().blocked : [...get().blocked, userId] }),
      unblockUser: (userId) => set({ blocked: get().blocked.filter((x) => x !== userId) }),
      markReported: (postId) => set({ reported: [...get().reported, postId] }),
      addGym: async (g) => {
        if (REMOTE) {
          const res = await remote.createGym(g);
          if (!res.ok || !res.data) return null;
          set({ gyms: [...get().gyms, res.data] });
          return res.data.id;
        }
        const id = 'g' + Date.now();
        set({ gyms: [...get().gyms, { ...g, id, routes: 0 }] });
        return id;
      },
      buyPro: (plan) => set({ isPro: true, proPlan: plan, proSince: Date.now() }),
      showToast: (t) => {
        set({ toast: t });
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => set({ toast: null }), 2200);
      },
      resetAll: () => set({ ...initial, hydrated: true }),
    }),
    {
      name: 'kineo-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ hydrated, toast, set: _s, ...rest }) => rest as unknown as State,
      onRehydrateStorage: () => () => useApp.setState({ hydrated: true }),
    }
  )
);

/** Helpers */
const NO_GYM: Gym = { id: '', name: '–', area: '', grading: 'v', routes: 0 };
export const gymOf = (gyms: Gym[], id: string): Gym => gyms.find((g) => g.id === id) ?? gyms[0] ?? NO_GYM;
export const ageFrom = (dob: string) => (Date.now() - new Date(dob + 'T00:00:00').getTime()) / 31557600000;
