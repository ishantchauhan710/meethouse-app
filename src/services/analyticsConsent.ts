import AsyncStorage from "@react-native-async-storage/async-storage";

import { Analytics } from "./analytics";
import { Crashlytics } from "./crashlytics";

/**
 * Anonymous usage-data consent. Defaults to false: analytics and
 * crash reporting stay off until the user opts in from Settings.
 */
export const ANALYTICS_CONSENT_KEY = "analyticsConsent";

// Reads the stored consent choice. Defaults to false, and any
// storage failure also reads as no consent.
export async function getAnalyticsConsent(): Promise<boolean> {
    try {
        return (
            (await AsyncStorage.getItem(ANALYTICS_CONSENT_KEY)) === "true"
        );
    } catch {
        return false;
    }
}

// Applies a consent choice to both analytics and crashlytics.
export async function applyAnalyticsConsent(
    enabled: boolean,
): Promise<void> {
    await Promise.all([
        Analytics.setCollectionEnabled(enabled),
        Crashlytics.setCollectionEnabled(enabled),
    ]);
}

// Stores a consent choice and applies it immediately.
export async function setAnalyticsConsent(
    enabled: boolean,
): Promise<void> {
    await AsyncStorage.setItem(
        ANALYTICS_CONSENT_KEY,
        enabled ? "true" : "false",
    );

    await applyAnalyticsConsent(enabled);
}

// Applies the stored consent choice at app start.
export async function applyStoredAnalyticsConsent(): Promise<void> {
    await applyAnalyticsConsent(await getAnalyticsConsent());
}
