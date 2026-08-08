import { router } from "expo-router";
import { useEffect } from "react";

import {
    authRepository,
    userRepository,
} from "@/src/repository";

import { locationService } from "@/src/services";
import { useAuthStore } from "@/src/store/auth";
import { useUserStore } from "@/src/store/user";

export function useAuth() {
  const {
    setAuthUser,
    setLoading,
  } = useAuthStore();

  const { setUser } = useUserStore();

  useEffect(() => {
    // On Auth state change
    const unsubscribe =
      authRepository.subscribe(user => {
        void (async () => {
          try {
            setAuthUser(user);

            // Not authenticated
            if (!user) {
              setUser(null);
              router.replace("/login");
              return;
            }

            // Get application user
            const userExists =
              await userRepository.getUser(user.uid);

            // Firebase user exists,
            // but profile has not been created.
            if (!userExists?.id) {
              router.replace("/create-profile");
              return;
            }

            setUser(userExists);

            router.replace("/home");
          } catch (error) {
            console.error(
              "Auth initialization failed:",
              error
            );

            setUser(null);
            setAuthUser(null);

            locationService.stopLocationWatcher();

            router.replace("/login");
          } finally {
            setLoading(false);
          }
        })();
      });

    return unsubscribe;
  }, [setAuthUser, setLoading, setUser]);
}
