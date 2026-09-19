import { create } from "zustand";

import { ProfileVisit } from "../types/db";

type ProfileVisitStore = {
    profileVisits: ProfileVisit[];

    setProfileVisits: (profileVisits: ProfileVisit[]) => void;
    removeProfileVisit: (profileVisitId: string) => void;

    clear: () => void;
};

export const useProfileVisitStore =
    create<ProfileVisitStore>(set => ({
        profileVisits: [],

        setProfileVisits: profileVisits =>
            set({ profileVisits }),

        removeProfileVisit: profileVisitId =>
            set(state => ({
                profileVisits: state.profileVisits.filter(
                    profileVisit => profileVisit.id !== profileVisitId
                ),
            })),

        clear: () =>
            set({ profileVisits: [] }),
    }));