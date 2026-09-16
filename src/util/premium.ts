import { useUserStore } from "@/src/store/user";
import { usePremium } from "../store/premium";

export function verifyPremium(): boolean {
    const hasPremium =
        useUserStore.getState().user?.hasPremium ?? false;

    if (!hasPremium) {
        usePremium.getState().showPremiumSheet();
        return false;
    }

    return true;
}