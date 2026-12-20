// Google Play subscriptions through RevenueCat. The website version is purchases.ts.
import { Platform } from 'react-native';
import Purchases, { PACKAGE_TYPE, type PurchasesPackage } from 'react-native-purchases';

export type Plan = { id: string; kind: 'yearly' | 'monthly' | 'other'; title: string; price: string };

/** The RevenueCat entitlement that opens day 22 onwards. */
const ENTITLEMENT = 'full_access';
const apiKey = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY;

export const purchasesAvailable = Platform.OS === 'android' && !!apiKey;

let configured = false;
let packages: PurchasesPackage[] = [];

export async function initPurchases(): Promise<void> {
  if (!purchasesAvailable || configured) return;
  Purchases.configure({ apiKey: apiKey! });
  configured = true;
}

export async function identifyPurchaser(userId: string | null): Promise<void> {
  if (!configured) return;
  try {
    if (userId) await Purchases.logIn(userId);
    else if (!(await Purchases.isAnonymous())) await Purchases.logOut();
  } catch {
    // Not fatal: purchases still work without an account.
  }
}

export async function getPlans(): Promise<Plan[]> {
  if (!configured) return [];
  try {
    const offerings = await Purchases.getOfferings();
    packages = offerings.current?.availablePackages ?? [];
    return packages.map((p) => ({
      id: p.identifier,
      kind: p.packageType === PACKAGE_TYPE.ANNUAL ? 'yearly' : p.packageType === PACKAGE_TYPE.MONTHLY ? 'monthly' : 'other',
      title: p.product.title,
      price: p.product.priceString,
    }));
  } catch {
    return [];
  }
}

export async function buyPlan(id: string): Promise<boolean> {
  const pkg = packages.find((p) => p.identifier === id);
  if (!pkg) return false;
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return !!customerInfo.entitlements.active[ENTITLEMENT];
  } catch {
    return false; // includes the reader closing the Google Play sheet
  }
}

export async function restorePurchases(): Promise<boolean> {
  if (!configured) return false;
  try {
    const info = await Purchases.restorePurchases();
    return !!info.entitlements.active[ENTITLEMENT];
  } catch {
    return false;
  }
}

export async function hasPremium(): Promise<boolean> {
  if (!configured) return false;
  try {
    const info = await Purchases.getCustomerInfo();
    return !!info.entitlements.active[ENTITLEMENT];
  } catch {
    return false;
  }
}
