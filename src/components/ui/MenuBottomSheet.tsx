import React, { forwardRef, useRef } from "react";

import AppBottomSheet, {
    AppBottomSheetRef,
} from "./AppBottomSheet";
import Pressable from "./Pressable";
import Text from "./Text";

export type MenuAction = {
    label: string;
    onClick: () => void;
    variant?: "default" | "danger";
    disabled?: boolean;
};

type Props = {
    actions: MenuAction[];
    title?: string;
};

const MenuBottomSheet = forwardRef<AppBottomSheetRef, Props>(
    ({ actions, title }, ref) => {
        const sheetRef = useRef<AppBottomSheetRef>(null);

        return (
            <AppBottomSheet
                ref={(instance) => {
                    sheetRef.current = instance;

                    if (typeof ref === "function") {
                        ref(instance);
                    } else if (ref) {
                        ref.current = instance;
                    }
                }}
                title={title}
                minHeight={0}
                gap="sm"
            >
                {actions.map((action, index) => {
                    const isDanger = action.variant === "danger";

                    return (
                        <Pressable
                            key={`${action.label}-${index}`}
                            disabled={action.disabled}
                            onPress={() => {
                                sheetRef.current?.dismiss();
                                action.onClick();
                            }}
                            className="py-3.5"
                        >
                            <Text
                                className={`text-base font-medium ${
                                    isDanger
                                        ? "text-destructive"
                                        : ""
                                } ${
                                    action.disabled
                                        ? "opacity-40"
                                        : ""
                                }`}
                            >
                                {action.label}
                            </Text>
                        </Pressable>
                    );
                })}
            </AppBottomSheet>
        );
    }
);

MenuBottomSheet.displayName = "MenuBottomSheet";

export default MenuBottomSheet;