import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AvatarCfg } from '@/components/Avatar';
import { DEFAULT_AVATAR, GYMS, SEED_POSTS, SEED_ROUTES, type Gym, type Post, type Route } from './data';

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
  addRoute: (r: Route) => void;
  updateRoute: (id: string, p: Partial<Route>) => void;
  toggleCheer: (postId: string) => void;
  blockUser: (userId: string) => void;
  unblockUser: (userId: string) => void;
  markReported: (postId: string) => void;
  addGym: (g: Gym) => void;
  buyPro: (plan: 'year' | 'month') => void;
  showToast: (t: string) => void;
  resetAll: () => void;
};

const initialProfile: Profile = {
  nickname: '', gender: null, dob: null, avatar: DEFAULT_AVATAR, lifeAct: null, lifeFreq: null, lifeGoals: [],
  health: null, healthNote: '', healthConsentAt: null, homeGymId: 'bb', sport: 'climb',
};

const initial = {
  settings: { theme: 'dark' as Theme, lang: 'en' as Lang, pub: true, hideBoard: false, autoShare: true },
  phone: '', email: '', blocked: [] as string[], reported: [] as string[], signedIn: false, onboarded: false, profile: initialProfile,
  gyms: GYMS, routes: SEED_ROUTES, posts: SEED_POSTS, cheered: {},
  isPro: false, proPlan: null, proSince: null, notifySports: {},
};

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      ...initial,
      hydrated: false,
      toast: null,
      set: (p) => set(p),
      setSettings: (p) => set({ settings: { ...get().settings, ...p } }),
      setProfile: (p) => set({ profile: { ...get().profile, ...p } }),
      addRoute: (r) => set({ routes: [r, ...get().routes] }),
      updateRoute: (id, p) => set({ routes: get().routes.map((r) => (r.id === id ? { ...r, ...p } : r)) }),
      toggleCheer: (postId) => set({ cheered: { ...get().cheered, [postId]: !get().cheered[postId] } }),
      blockUser: (userId) => set({ blocked: get().blocked.includes(userId) ? get().blocked : [...get().blocked, userId] }),
      unblockUser: (userId) => set({ blocked: get().blocked.filter((x) => x !== userId) }),
      markReported: (postId) => set({ reported: [...get().reported, postId] }),
      addGym: (g) => set({ gyms: [...get().gyms, g] }),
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
export const gymOf = (gyms: Gym[], id: string) => gyms.find((g) => g.id === id) ?? gyms[0];
export const ageFrom = (dob: string) => (Date.now() - new Date(dob + 'T00:00:00').getTime()) / 31557600000;
