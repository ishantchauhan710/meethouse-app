import { PropsWithChildren, useEffect } from "react";

import * as authRepository from "@/src/repository/auth";
import { useAuthStore } from "@/src/store/auth";

export function AuthProvider({ children }: PropsWithChildren) {
  const { setUser, setLoading } = useAuthStore();

  useEffect(() => {
    const unsubscribe = authRepository.subscribe((user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, [setUser, setLoading]);

  return children;
}