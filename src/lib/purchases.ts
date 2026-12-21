// Website version: subscriptions are bought in the Android app through Google Play.
// The phone version is purchases.native.ts.

export type Plan = { id: string; kind: 'yearly' | 'monthly' | 'other'; title: string; price: string };

export const purchasesAvailable = false;

export async function initPurchases(): Promise<void> {}
export async function identifyPurchaser(_userId: string | null): Promise<void> {}
export async function getPlans(): Promise<Plan[]> {
  return [];
}
export async function buyPlan(_id: string): Promise<boolean> {
  return false;
}
export async function restorePurchases(): Promise<boolean> {
  return false;
}
export async function hasPremium(): Promise<boolean> {
  return false;
}
