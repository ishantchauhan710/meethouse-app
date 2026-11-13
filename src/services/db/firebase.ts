import { getApp } from "@react-native-firebase/app";
import {
    initializeAppCheck,
    ReactNativeFirebaseAppCheckProvider,
} from "@react-native-firebase/app-check";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { Platform } from "react-native";

// One-time Firebase-related setup at startup: Google Sign-In config plus
// App Check attestation (see initializeAppCheckIfNative below).
export function initializeFirebase() {
    GoogleSignin.configure({
        webClientId: "455260022925-dohce7q896qhpovrrmp5vm2gr69trnhv.apps.googleusercontent.com",
    });

    initializeAppCheckIfNative();
}

/**
 * Firebase App Check: attests that Firestore/Storage/Functions traffic
 * comes from a genuine, untampered Meethouse build. The SDK was bundled
 * but never initialized, so backend calls had no app attestation at all.
 *
 * Providers: Play Integrity on Android, App Attest (with DeviceCheck
 * fallback) on iOS, debug provider in dev builds. Debug builds need their
 * debug token registered in the Firebase console to pass attestation.
 *
 * NOTE: initializing the client only starts sending tokens. Enforcement
 * is a separate Firebase console setting per service (Firestore, Storage,
 * Functions) and must be turned on there — until then App Check runs in
 * monitoring mode and blocks nothing.
 */
function initializeAppCheckIfNative() {
    if (Platform.OS === "web") {
        return;
    }

    try {
        const provider = new ReactNativeFirebaseAppCheckProvider({
            android: { provider: __DEV__ ? "debug" : "playIntegrity" },
            apple: {
                provider: __DEV__
                    ? "debug"
                    : "appAttestWithDeviceCheckFallback",
            },
        });

        initializeAppCheck(getApp(), {
            provider,
            isTokenAutoRefreshEnabled: true,
        });
    } catch (error) {
        // Attestation must never break startup (e.g. Expo Go, where the
        // native module is absent). Log and continue without it.
        console.warn("App Check initialization failed:", error);
    }
}