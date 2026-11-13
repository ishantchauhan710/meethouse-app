import {
    getCrashlytics,
    log,
    recordError,
    setCrashlyticsCollectionEnabled,
    setUserId,
} from "@react-native-firebase/crashlytics";

const crashlytics = getCrashlytics();

export const Crashlytics = {
    log: (message: string) => {
        try {
            log(crashlytics, message);
        } catch (error) {
            console.log("Crashlytics log error:", error);
        }
    },


    recordError: (error: Error) => {
        try {
            recordError(crashlytics, error);
        } catch (error) {
            console.log("Crashlytics record error:", error);
        }
    },

    setUserId: async (uid: string) => {
        try {
            await setUserId(crashlytics, uid);
        } catch (error) {
            console.log("Crashlytics user ID error:", error);
        }
    },

    // Turns collection on or off at runtime, driven by the
    // user's consent choice in Settings (defaults to off).
    setCollectionEnabled: async (enabled: boolean) => {
        try {
            await setCrashlyticsCollectionEnabled(crashlytics, enabled);
        } catch (error) {
            console.log("Crashlytics collection error:", error);
        }
    },
};