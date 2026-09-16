import { usePremium } from "@/src/store/premium";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { AppBottomSheetRef } from "../ui/AppBottomSheet";
import PremiumSheet from "./PremiumSheet";

export default function GlobalPremiumSheet() {
    const sheetRef = useRef<AppBottomSheetRef>(null);

    const visible = usePremium(
        (state) => state.visible
    );

    useEffect(() => {
        if (visible) {
            sheetRef.current?.present();
        } else {
            sheetRef.current?.dismiss();
        }
    }, [visible]);

    return (
        <PremiumSheet
            ref={sheetRef}
            onOpen={() => {
                usePremium.getState().hidePremiumSheet();
                router.push("/premium");
            }}
            onDismiss={() => usePremium.getState().hidePremiumSheet()}
        />
    );
}