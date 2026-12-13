import { REMOTE, currentUserId, fetchBlocks, fetchFeed, fetchGyms, fetchMe, fetchMyRoutes } from './remote';
import { useApp } from './store';
import { supabase } from './supabase';

let inFlight: Promise<boolean> | null = null;

/** Pull everything for the signed-in user from Supabase into the store. Returns false when there is no session. */
export function syncAll(): Promise<boolean> {
  if (!REMOTE) return Promise.resolve(true);
  if (!inFlight) inFlight = run().finally(() => { inFlight = null; });
  return inFlight;
}

async function run(): Promise<boolean> {
  const uid = await currentUserId();
  if (!uid) return false;
  try {
    const [gyms, me, routes, feed, blocks] = await Promise.all([fetchGyms(), fetchMe(uid), fetchMyRoutes(uid), fetchFeed(uid), fetchBlocks()]);
    const st = useApp.getState();
    useApp.setState({
      signedIn: true,
      gyms,
      onboarded: me.onboarded,
      profile: { ...st.profile, ...me.profile },
      settings: me.settings ? { ...st.settings, ...me.settings } : st.settings,
      routes,
      posts: feed.posts,
      authors: { ...feed.authors, ...blocks.authors },
      cheered: feed.cheered,
      blocked: blocks.ids,
    });
    return true;
  } catch {
    return true; // signed in, but sync failed: keep cached state; screens can retry via refreshFeed
  }
}

/** Refresh only the community feed + blocks (pull to refresh). */
export async function refreshFeed(): Promise<boolean> {
  if (!REMOTE) return true;
  const uid = await currentUserId();
  if (!uid) return false;
  try {
    const [feed, blocks] = await Promise.all([fetchFeed(uid), fetchBlocks()]);
    useApp.setState((s) => ({ posts: feed.posts, authors: { ...s.authors, ...feed.authors, ...blocks.authors }, cheered: feed.cheered, blocked: blocks.ids }));
    return true;
  } catch { return false; }
}

/** Keep signed-in flag honest when the session ends (token revoked, account deleted on another device...). */
export function watchSession() {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') useApp.setState({ signedIn: false });
  });
  return () => data.subscription.unsubscribe();
}
