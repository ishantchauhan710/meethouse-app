
import { router as expoRouter } from "expo-router";

let isNavigating = false;

function navigate(
    action: "push" | "replace" | "back",
    href?: Parameters<typeof expoRouter.push>[0]
) {
    if (isNavigating) return;

    isNavigating = true;

    if (action === "back") {
        expoRouter.back();
    } else if (href !== undefined) {
        expoRouter[action](href);
    }

    setTimeout(() => {
        isNavigating = false;
    }, 600);
}

export const router = {
    ...expoRouter,

    push: (href: Parameters<typeof expoRouter.push>[0]) =>
        navigate("push", href),

    replace: (href: Parameters<typeof expoRouter.replace>[0]) =>
        navigate("replace", href),

    back: () => navigate("back"),
};
