import { getApp } from "@react-native-firebase/app";
import {
  fetchAndActivate,
  getRemoteConfig,
  getValue,
} from "@react-native-firebase/remote-config";

const remoteConfig = getRemoteConfig(getApp());

export type Plan = {
  id: string;
  title: string;
  price: string;
  originalPrice?: string;
  subtitle: string;
  badge?: string;
  secondaryText?: string;
  featuresTitle?: string;
  features?: string[];
};

export const DEFAULT_PLANS: Plan[] = [
  {
    id: "free",
    title: "Free Plan",
    price: "₹0",
    originalPrice: "",
    subtitle: "Free forever",
    secondaryText: "Get Started",
    featuresTitle: "FEATURES",
    features: [
      "Everything in basic",
      "Discover people up to 5 km away",
      "Ghost Mode",
      "Chat with nearby people",
      "Exclusive Meetup Feature",
      "Premium rewards",
    ],
  },
];

export async function initializeRemoteConfig(): Promise<void> {
  remoteConfig.settings = {
    fetchTimeoutMillis: 60_000,
    minimumFetchIntervalMillis: __DEV__ ? 0 : 60 * 60 * 1000,
  };

  try {
    await fetchAndActivate(remoteConfig);
  } catch (error) {
    console.warn("[RemoteConfig] Failed to fetch configuration:", error);
  }
}

export function getLocationRefreshInterval(): number {
  const seconds = Number(
    getValue(remoteConfig, "location_refresh_interval").asString()
  );

  return (Number.isFinite(seconds) && seconds > 0 ? seconds : 5) * 1000;
}

export function getNearbyRadius(): number {
  const radius = Number(
    getValue(remoteConfig, "nearby_radius").asString()
  );

  return Number.isFinite(radius) && radius > 0 ? radius : 5;
}

function isPlan(value: unknown): value is Plan {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const plan = value as Record<string, unknown>;

  return (
    typeof plan.id === "string" &&
    typeof plan.title === "string" &&
    typeof plan.price === "string" &&
    typeof plan.subtitle === "string" &&
    (plan.features === undefined ||
      (Array.isArray(plan.features) &&
        plan.features.every((feature) => typeof feature === "string")))
  );
}

export function getPremiumPlans(): Plan[] {
  try {
    const raw = getValue(remoteConfig, "premium_plans").asString();

    if (!raw.trim()) {
      return DEFAULT_PLANS;
    }

    const parsed: unknown = JSON.parse(raw);

    if (Array.isArray(parsed) && parsed.every(isPlan)) {
      return parsed;
    }

    console.warn("[RemoteConfig] Invalid premium_plans format.");
  } catch (error) {
    console.warn("[RemoteConfig] Failed to parse premium_plans:", error);
  }

  return DEFAULT_PLANS;
}