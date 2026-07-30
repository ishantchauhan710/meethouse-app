import { RelativePathString, router } from "expo-router";
import { useEffect, useState } from "react";
import { useAuth } from "./useAuth";

type AuthState = "authenticated" | "unauthenticated";

export function useAuthAction(
  expectedState: AuthState,
  redirectTo: string
) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!loading) return;

    const success =
      expectedState === "authenticated"
        ? !!user
        : !user;

    if (success) {
      setLoading(false);
      router.replace(redirectTo as RelativePathString);
    }
  }, [loading, user, expectedState, redirectTo]);

  async function run(action: () => Promise<void>) {
    if (loading) return;

    try {
      setLoading(true);
      await action();
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  }

  return {
    loading,
    run,
  };
}