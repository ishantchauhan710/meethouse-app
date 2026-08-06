import { router } from "expo-router";
import { PropsWithChildren, useEffect } from "react";

import { useAuthStore } from "@/src/store/auth";
import { usePresenceStore } from "@/src/store/presence";
import { authRepository, userRepository } from "../repository";
import { locationService, realtimeService } from "../services";
import {
  setupPresence,
  subscribeToAllPresence,
} from "../services/realtimedb/presence";
import { useUserStore } from "../store/user";

export function AuthProvider({ children }: PropsWithChildren) {
  const { setAuthUser, setLoading } = useAuthStore();
  const { setUser } = useUserStore();
  const { setAllPresence } = usePresenceStore();

  useEffect(() => {
    let unsubscribePresence: (() => void) | undefined;
    let unsubscribePresenceListener: (() => void) | undefined;

    const unsubscribeAuth = authRepository.subscribe((user) => {
      void (async () => {
        try {
          setAuthUser(user);

          if (user) {
            const userExists = await userRepository.getUser(user.uid);

            if (userExists?.id) {
              setUser(userExists);

              unsubscribePresence?.();
              unsubscribePresenceListener?.();

              unsubscribePresence = setupPresence(user.uid);

              unsubscribePresenceListener = subscribeToAllPresence(
                (presence) => {
                  setAllPresence(presence);
                }
              );

              realtimeService.start();
              router.replace("/home");
            } else {
              router.replace("/create-profile");
            }
          } else {
            unsubscribePresence?.();
            unsubscribePresenceListener?.();

            unsubscribePresence = undefined;
            unsubscribePresenceListener = undefined;

            setUser(null);
            setAuthUser(null);

            router.replace("/login");
          }
        } catch (error) {
          console.error(error);

          unsubscribePresence?.();
          unsubscribePresenceListener?.();

          locationService.stopLocationWatcher();
          router.replace("/login");
        } finally {
          setLoading(false);
        }
      })();
    });

    return () => {
      unsubscribePresence?.();
      unsubscribePresenceListener?.();
      unsubscribeAuth();
    };
  }, []);

  return children;
}