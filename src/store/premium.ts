import { create } from "zustand";

interface PremiumSheetState {
    visible: boolean;
    showPremiumSheet: () => void;
    hidePremiumSheet: () => void;
}

export const usePremium = create<PremiumSheetState>((set) => ({
    visible: false,

    showPremiumSheet: () => set({ visible: true }),

    hidePremiumSheet: () => set({ visible: false }),
}));