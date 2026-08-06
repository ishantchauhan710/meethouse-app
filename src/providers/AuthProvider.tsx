import { router } from "expo-router";
import { PropsWithChildren, useEffect } from "react";

import { useAuthStore } from "@/src/store/auth";
import { authRepository, userRepository } from "../repository";
import { locationService, realtimeService } from "../services";
import { useUserStore } from "../store/user";

export function AuthProvider({ children }: PropsWithChildren) {
  const { setAuthUser, setLoading } = useAuthStore();
  const { setUser } = useUserStore();

  useEffect(() => {
    const unsubscribe = authRepository.subscribe((user) => {
      void (async () => {
        try {
          setAuthUser(user);

          // If firebase auth has user
          if (user) {
            // If user exists in firestore
            const userExists = await userRepository.getUser(user.uid);

            if (userExists?.id) {
              setUser(userExists);
              realtimeService.start();
              router.replace("/home");
            } else {
              router.replace("/create-profile");
            }
          } else {
            setUser(null);
            setAuthUser(null);
            router.replace("/login");
          }
        } catch (error) {
          console.error("Failed to initialize auth:", error);

          setAuthUser(null);
          setUser(null);
          locationService.stopLocationWatcher();
          router.replace("/login");
        } finally {
          setLoading(false);
        }
      })();
    });

    return unsubscribe;
  }, [setAuthUser, setLoading]);

  return children;
}