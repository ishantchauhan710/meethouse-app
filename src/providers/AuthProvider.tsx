import { router } from "expo-router";
import { PropsWithChildren, useEffect } from "react";

import { useAuthStore } from "@/src/store/auth";
import { usePresenceStore } from "@/src/store/presence";
import { useUserStore } from "@/src/store/user";

import {
  authRepository,
  userRepository,
} from "../repository";

import {
  locationService,
  realtimeService,
} from "../services";

import {
  initializePushNotifications,
} from "../services/push";

import {
  listenForTokenRefresh,
  registerForPushNotifications,
} from "../services/notification";

import {
  setupPresence,
  subscribeToAllPresence,
} from "../services/realtimedb/presence";

export function AuthProvider({
  children,
}: PropsWithChildren) {
  const { setAuthUser, setLoading } =
    useAuthStore();

  const { setUser } = useUserStore();

  const { setAllPresence } =
    usePresenceStore();

  useEffect(() => {
    let unsubscribePresence:
      | (() => void)
      | undefined;

    let unsubscribePresenceListener:
      | (() => void)
      | undefined;

    let unsubscribeTokenRefresh:
      | (() => void)
      | undefined;

    let unsubscribePush:
      | (() => void)
      | undefined;

    const unsubscribeAuth =
      authRepository.subscribe(user => {
        void (async () => {
          try {
            setAuthUser(user);

            if (user) {
              const userExists =
                await userRepository.getUser(
                  user.uid
                );

              if (userExists?.id) {
                setUser(userExists);

                // Register push notifications
                try {
                  const token =
                    await registerForPushNotifications();

                  if (
                    token &&
                    token !== userExists.fcmToken
                  ) {
                    await userRepository.updateUser(
                      user.uid,
                      {
                        fcmToken: token,
                      }
                    );
                  }

                  unsubscribeTokenRefresh?.();

                  unsubscribeTokenRefresh =
                    listenForTokenRefresh(
                      async token => {
                        await userRepository.updateUser(
                          user.uid,
                          {
                            fcmToken: token,
                          }
                        );
                      }
                    );

                  unsubscribePush?.();

                  // Notifications when app is killed
                  unsubscribePush =
                    initializePushNotifications();
                } catch (error) {
                  console.error(
                    "Push initialization failed",
                    error
                  );
                }

                unsubscribePresence?.();
                unsubscribePresenceListener?.();

                unsubscribePresence =
                  setupPresence(user.uid);

                unsubscribePresenceListener =
                  subscribeToAllPresence(
                    presence => {
                      setAllPresence(
                        presence
                      );
                    }
                  );

                realtimeService.start();

                router.replace("/home");
              } else {
                router.replace(
                  "/create-profile"
                );
              }
            } else {
              unsubscribePresence?.();
              unsubscribePresenceListener?.();
              unsubscribeTokenRefresh?.();
              unsubscribePush?.();

              unsubscribePresence =
                undefined;

              unsubscribePresenceListener =
                undefined;

              unsubscribeTokenRefresh =
                undefined;

              unsubscribePush =
                undefined;

              setUser(null);
              setAuthUser(null);

              router.replace("/login");
            }
          } catch (error) {
            console.error(error);

            unsubscribePresence?.();
            unsubscribePresenceListener?.();
            unsubscribeTokenRefresh?.();
            unsubscribePush?.();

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
      unsubscribeTokenRefresh?.();
      unsubscribePush?.();
      unsubscribeAuth();
    };
  }, []);

  return children;
}