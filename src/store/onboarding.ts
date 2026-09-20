import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type OnboardingStore = {
    hasSeenIntroVideo: boolean;
    setHasSeenIntroVideo: (value: boolean) => void;

    hasSeenTerms: boolean;
    setHasSeenTerms: (value: boolean) => void;
};

export const useOnboardingStore = create<OnboardingStore>()(
    persist(
        (set) => ({
            hasSeenIntroVideo: false,

            setHasSeenIntroVideo: (value) =>
                set({ hasSeenIntroVideo: value }),

            hasSeenTerms: false,

            setHasSeenTerms: (value) =>
                set({ hasSeenTerms: value }),
        }),
        {
            name: "onboarding-storage",
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);