import { create } from "zustand";

type OnboardingStore = {
  hasSeenIntroVideo: boolean;
  setHasSeenIntroVideo: (value: boolean) => void;
};

export const useOnboardingStore = create<OnboardingStore>((set) => ({
  hasSeenIntroVideo: false,

  setHasSeenIntroVideo: (value) =>
    set({ hasSeenIntroVideo: value }),
}));