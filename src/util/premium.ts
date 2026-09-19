import { useUserStore } from "@/src/store/user";
import { router } from "expo-router";

export function verifyPremium(): boolean {
    const hasPremium =
        useUserStore.getState().user?.hasPremium ?? false;

    if (!hasPremium) {
        router.push("/premium");
        return false;
    }

    return true;
}