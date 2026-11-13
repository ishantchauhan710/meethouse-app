import { router } from "@/src/util/router";
import { useEffect } from "react";

import {
  authRepository,
  userPrivateRepository,
  userRepository,
} from "@/src/repository";

import { useAuthStore } from "@/src/store/auth";
import { useUserStore } from "@/src/store/user";
import Purchases from "react-native-purchases";
import { Analytics } from "../services/analytics";
import { Crashlytics } from "../services/crashlytics";

export function useAuth() {
  const {
    setAuthUser,
    setLoading,
  } = useAuthStore();

  const { setUser } = useUserStore();

  useEffect(() => {
    const unsubscribe =
      authRepository.subscribe(user => {
        void (async () => {
          try {
            setAuthUser(user);

            // Not authenticated
            if (!user) {
              Crashlytics.log("User signed out");

              await Analytics.logEvent("auth_signed_out");

              setUser(null);
              router.replace("/login");
              return;
            }

            Crashlytics.log(
              "Firebase authentication successful"
            );

            await Analytics.logEvent(
              "auth_authenticated"
            );

            // Get application user
            const userExists =
              await userRepository.getUser(user.uid);

            // Firebase user exists,
            // but profile has not been created.
            if (!userExists?.id) {
              Crashlytics.log(
                "Authenticated user has no profile"
              );

              await Analytics.logEvent(
                "auth_profile_missing"
              );

              router.replace("/create-profile");
              return;
            }

            // Private fields live in `userPrivate`; merge them into
            // the local profile so screens keep working unchanged.
            const privateData = await userPrivateRepository
              .getUserPrivate(user.uid)
              .catch(() => null);

            setUser({ ...userExists, ...(privateData ?? {}) });

            // Identify this user to RevenueCat with the Firebase UID
            // so the RevenueCat webhook can map purchases back to
            // this profile. Best effort: never break sign-in.
            try {
              await Purchases.logIn(user.uid);
            } catch {
              // RevenueCat identification is best effort.
            }

            // Associate Crashlytics reports
            // with this Firebase user.
            await Crashlytics.setUserId(user.uid);

            // Associate Analytics events
            // with this Firebase user.
            await Analytics.setUserId(user.uid);

            Crashlytics.log(
              "User profile loaded successfully"
            );

            await Analytics.logEvent(
              "auth_profile_loaded"
            );

            router.replace("/home");
          } catch (error) {
            console.error(
              "Auth initialization failed:",
              error
            );

            Crashlytics.recordError(
              error instanceof Error
                ? error
                : new Error(String(error))
            );

            Crashlytics.log(
              "Auth initialization failed"
            );

            await Analytics.logEvent(
              "auth_initialization_failed"
            );

            setUser(null);
            setAuthUser(null);

            router.replace("/login");
          } finally {
            setLoading(false);
          }
        })();
      });

    return unsubscribe;
  }, [setAuthUser, setLoading, setUser]);
}