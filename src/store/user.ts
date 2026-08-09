import { create } from "zustand";

import { User } from "../types/db";

type UserStore = {
    user: User | null;
    loading: boolean;

    setUser: (user: User | null) => void;
    setLoading: (loading: boolean) => void;

    updateUser: (data: Partial<User>) => void;
};

export const useUserStore = create<UserStore>((set) => ({
    user: null,
    loading: true,

    setUser: (user) => set({ user }),

    setLoading: (loading) => set({ loading }),

    updateUser: (data) =>
        set((state) => ({
            user: state.user
                ? {
                      ...state.user,
                      ...data,
                  }
                : null,
        })),
}));