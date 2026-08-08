import { useEffect } from "react";

import { realtimeService } from "@/src/services";
import {
    setupPresence,
    subscribeToAllPresence,
} from "@/src/services/realtimedb/presence";
import { usePresenceStore } from "@/src/store/presence";

export function usePresence(userId: string | null) {
  const { setAllPresence } = usePresenceStore();

  useEffect(() => {
    if (!userId) {
      realtimeService.stop?.();
      return;
    }

    const unsubscribePresence =
      setupPresence(userId);

    const unsubscribePresenceListener =
      subscribeToAllPresence(presence => {
        setAllPresence(presence);
      });

    realtimeService.start();

    return () => {
      unsubscribePresence?.();
      unsubscribePresenceListener?.();

      realtimeService.stop?.();
    };
  }, [userId, setAllPresence]);
}
