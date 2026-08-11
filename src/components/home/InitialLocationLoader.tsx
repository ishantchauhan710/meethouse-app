import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

import { useTheme } from "../../providers/ThemeProvider";
import Text from "../ui/Text";

type Props = {
    visible: boolean;
};

const LOADING_MESSAGES = [
    {
        title: "Finding your location",
        description: "Getting your location to find people nearby",
    },
    {
        title: "Finding people nearby",
        description: "Checking who's around you",
    },
    {
        title: "Almost there",
        description: "Preparing your nearby map",
    },
    {
        title: "Taking a little longer",
        description: "Hang tight, we're almost ready",
    },
];

export default function InitialLocationLoader({
    visible,
}: Props) {
    const theme = useTheme();

    const [messageIndex, setMessageIndex] = useState(0);

    useEffect(() => {
        if (!visible) {
            setMessageIndex(0);
            return;
        }

        const interval = setInterval(() => {
            setMessageIndex((current) =>
                Math.min(
                    current + 1,
                    LOADING_MESSAGES.length - 1
                )
            );
        }, 2500);

        return () => clearInterval(interval);
    }, [visible]);

    if (!visible) {
        return null;
    }

    const message = LOADING_MESSAGES[messageIndex];

    return (
        <View
            pointerEvents="auto"
            className="absolute inset-0 z-50 items-center justify-center"
            style={{
                backgroundColor: "rgba(15, 23, 42, 0.28)",
            }}
        >
            <View
                className="w-[230px] items-center rounded-3xl bg-white px-7 py-7"
                style={{
                    shadowColor: "#000",
                    shadowOffset: {
                        width: 0,
                        height: 10,
                    },
                    shadowOpacity: 0.12,
                    shadowRadius: 30,
                    elevation: 10,
                }}
            >
                <ActivityIndicator
                    size="small"
                    color={theme.primary}
                />

                <Text className="mt-4 text-center text-base font-semibold text-neutral-900">
                    {message.title}
                </Text>

                <Text className="mt-1.5 text-center text-xs leading-5 text-neutral-500">
                    {message.description}
                </Text>
            </View>
        </View>
    );
}