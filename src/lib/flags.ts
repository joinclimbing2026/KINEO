/**
 * Feature flags for v1. Flip to true to bring a feature back (code is kept, just not reachable).
 * Source of truth for scope: /Shared/Kineo/v1-decisions.md
 */
export const FLAGS = {
  // auth
  emailOtp: false,  // OFF by user decision (13 Dec 2026); set true to bring back email one-time code
  phoneOtp: false,  // deferred: no SMS provider yet
  // features removed from the first release
  pro: false,       // paywall, Pro pill, locked stats, membership card
  ai: false,        // Ask Kineo button + screen (needs Gemini Edge Function)
  board: false,     // leaderboard tab
  sportSwitch: false,
  analytics: false,
  // feed (v1 shows Cheer only)
  clips: false,
  comments: false,  // "Beta" chat
  // safety (Apple 1.2)
  moderation: true, // report / block / content filter / contact info
  // hidden reviewer sign-in (email+password): tap the fox 7 times on the login screen. For Apple/Google review accounts only.
  reviewerLogin: true,
  // dev only: tap-to-fill demo OTP, only ever visible in __DEV__ builds without Supabase
  devOtpHint: __DEV__,
} as const;

/** Placeholders until the user provides real values. */
export const LINKS = {
  supportEmail: 'support@example.com', // TODO(user): real support / privacy contact
  terms: 'https://example.com/terms',  // TODO(user): hosted Terms URL
  privacy: 'https://example.com/privacy', // TODO(user): hosted Privacy URL
  deleteAccountWeb: 'https://example.com/delete-account', // TODO(BE): Google Play web deletion link
};
