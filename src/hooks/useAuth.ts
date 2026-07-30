import { useAuthStore } from "../store/auth";

export function useAuth() {
  const { user, loading } = useAuthStore();

  return {
    user,
    loading,
    isLoggedIn: !!user,
  };
}