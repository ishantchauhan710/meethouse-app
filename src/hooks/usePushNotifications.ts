import { useCallback, useEffect, useRef } from "react";

import { userRepository } from "@/src/repository";
import {
    listenForTokenRefresh,
    registerForPushNotifications,
} from "@/src/services/notification";
import {
    initializePushNotifications,
} from "@/src/services/push";

export function usePushNotifications(
  userId: string | null,
  currentToken?: string | null
) {
  const unsubscribeTokenRefresh = useRef<
    (() => void) | undefined
  >(undefined);

  const unsubscribePush = useRef<
    (() => void) | undefined
  >(undefined);

  const cleanup = useCallback(() => {
    unsubscribeTokenRefresh.current?.();
    unsubscribePush.current?.();

    unsubscribeTokenRefresh.current = undefined;
    unsubscribePush.current = undefined;
  }, []);

  useEffect(() => {
    if (!userId) {
      cleanup();
      return;
    }

    let cancelled = false;

    const setup = async () => {
      try {
        const token =
          await registerForPushNotifications();

        if (cancelled) return;

        if (token && token !== currentToken) {
          await userRepository.updateUser(userId, {
            fcmToken: token,
          });
        }

        unsubscribeTokenRefresh.current?.();

        unsubscribeTokenRefresh.current =
          listenForTokenRefresh(async token => {
            if (cancelled) return;

            await userRepository.updateUser(userId, {
              fcmToken: token,
            });
          });

        unsubscribePush.current?.();

        // Handles notifications when app is killed.
        unsubscribePush.current =
          initializePushNotifications();
      } catch (error) {
        console.error(
          "Push initialization failed:",
          error
        );
      }
    };

    void setup();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [userId, currentToken, cleanup]);
}
