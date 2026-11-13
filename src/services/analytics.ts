import {
    getAnalytics,
    logEvent,
    setAnalyticsCollectionEnabled,
    setUserId,
} from "@react-native-firebase/analytics";

const analytics = getAnalytics();

export const Analytics = {
    logEvent: async (
        name: string,
        params?: Record<string, any>
    ) => {
        try {
            await logEvent(analytics, name, params);
        } catch (error) {
            console.log("Analytics error:", error);
        }
    },

    setUserId: async (uid: string) => {
        try {
            await setUserId(analytics, uid);
        } catch (error) {
            console.log("Analytics user ID error:", error);
        }
    },

    // Turns collection on or off at runtime, driven by the
    // user's consent choice in Settings (defaults to off).
    setCollectionEnabled: async (enabled: boolean) => {
        try {
            await setAnalyticsCollectionEnabled(analytics, enabled);
        } catch (error) {
            console.log("Analytics collection error:", error);
        }
    },
};