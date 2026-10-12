import { useUserStore } from "@/src/store/user";
import { router } from "@/src/util/router";

export function verifyPremium(shouldRedirect = true): boolean {
    const hasPremium =
        useUserStore.getState().user?.hasPremium ?? false;

    if (!hasPremium && shouldRedirect) {
        router.push("/premium");
        return false;
    }

    return true;
}