/**
 * Subscriptions (Kineo Pro).
 *
 * Production: RevenueCat — `npx expo install react-native-purchases` (needs a development build),
 * configure products `kineo_pro_yearly` (7-day free trial) and `kineo_pro_monthly`, entitlement `pro`.
 *   Purchases.configure({ apiKey: Platform.OS === 'ios' ? RC_IOS_KEY : RC_ANDROID_KEY, appUserID: supabaseUserId })
 *   const offerings = await Purchases.getOfferings()
 *   await Purchases.purchasePackage(pkg)  → customerInfo.entitlements.active.pro
 *   await Purchases.restorePurchases()
 * Always show store prices from offerings (pkg.product.priceString) — the ฿ values below are design placeholders.
 */
export type PlanId = 'year' | 'month';

export const PLANS: Record<PlanId, { productId: string; price: string; perMonth?: string; trialDays?: number }> = {
  year: { productId: 'kineo_pro_yearly', price: '฿790', perMonth: '฿66', trialDays: 7 },
  month: { productId: 'kineo_pro_monthly', price: '฿99' },
};

/** Demo purchase — resolves after a short delay. Replace with RevenueCat. */
export async function purchase(_plan: PlanId): Promise<{ ok: boolean }> {
  await new Promise((r) => setTimeout(r, 1100));
  return { ok: true };
}

export async function restore(): Promise<{ restored: boolean }> {
  await new Promise((r) => setTimeout(r, 600));
  return { restored: false };
}
