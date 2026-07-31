import { useKeyboardOffset } from "@/src/hooks/useKeyboardOffset";
import React, { ReactNode } from "react";
import {
    Animated,
    StyleProp,
    ViewStyle,
} from "react-native";


type Props = {
    children: ReactNode;
    style?: StyleProp<ViewStyle>;
    enabled?: boolean;
};

export default function KeyboardShiftView({
    children,
    style,
    enabled = true,
}: Props) {
    const keyboardOffset = useKeyboardOffset();

    return (
        <Animated.View
            style={[
                {
                    flex: 1,
                    paddingBottom: enabled
                        ? keyboardOffset
                        : 0,
                },
                style,
            ]}
        >
            {children}
        </Animated.View>
    );
}