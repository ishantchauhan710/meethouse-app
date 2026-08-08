import { PropsWithChildren } from "react";

import { useAuth } from "@/src/hooks/useAuth";
import { usePresence } from "@/src/hooks/usePresence";
import { usePushNotifications } from "@/src/hooks/usePushNotifications";

import { useAuthStore } from "@/src/store/auth";
import { useUserStore } from "@/src/store/user";

export function AuthProvider({
  children,
}: PropsWithChildren) {
  const { authUser } = useAuthStore();
  const { user } = useUserStore();

  useAuth();

  // Only starts after the Firestore user exists.
  usePushNotifications(
    user?.id ?? null,
    user?.fcmToken
  );

  // Presence can use the Firebase UID.
  usePresence(authUser?.uid ?? null);

  return children;
}