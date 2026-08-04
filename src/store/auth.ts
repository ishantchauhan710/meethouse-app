import { create } from "zustand";
import { AuthUser } from "../types/db";

type AuthStore = {
  authUser: AuthUser | null;
  loading: boolean;

  setAuthUser: (user: AuthUser | null) => void;
  setLoading: (loading: boolean) => void;
};

export const useAuthStore = create<AuthStore>((set) => ({
  authUser: null,
  loading: true,

  setAuthUser: (authUser) => set({ authUser }),
  setLoading: (loading) => set({ loading }),
}));