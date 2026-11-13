import AsyncStorage from "@react-native-async-storage/async-storage";

import { Analytics } from "./analytics";
import { Crashlytics } from "./crashlytics";

/**
 * Anonymous usage-data consent. Defaults to false: analytics and
 * crash reporting stay off until the user opts in from Settings.
 */
export const ANALYTICS_CONSENT_KEY = "analyticsConsent";

export async function getAnalyticsConsent(): Promise<boolean> {
    try {
        return (
            (await AsyncStorage.getItem(ANALYTICS_CONSENT_KEY)) === "true"
        );
    } catch {
        return false;
    }
}

export async function applyAnalyticsConsent(
    enabled: boolean,
): Promise<void> {
    await Promise.all([
        Analytics.setCollectionEnabled(enabled),
        Crashlytics.setCollectionEnabled(enabled),
    ]);
}

export async function setAnalyticsConsent(
    enabled: boolean,
): Promise<void> {
    await AsyncStorage.setItem(
        ANALYTICS_CONSENT_KEY,
        enabled ? "true" : "false",
    );

    await applyAnalyticsConsent(enabled);
}

export async function applyStoredAnalyticsConsent(): Promise<void> {
    await applyAnalyticsConsent(await getAnalyticsConsent());
}
