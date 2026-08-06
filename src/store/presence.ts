import { create } from "zustand";

type Presence = {
    online: boolean;
    lastSeen: number;
};

type PresenceState = {
    users: Record<string, Presence>;
    setPresence: (userId: string, presence: Presence) => void;
    setAllPresence: (users: Record<string, Presence>) => void;
};

export const usePresenceStore = create<PresenceState>((set) => ({
    users: {},
    setPresence: (userId, presence) =>
        set((state) => ({
            users: {
                ...state.users,
                [userId]: presence,
            },
        })),
    setAllPresence: (users) => set({ users }),
}));