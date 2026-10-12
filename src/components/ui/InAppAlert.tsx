import { useInAppAlertStore } from "@/src/store/inAppAlert";
import { router } from "@/src/util/router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import Pressable from "./Pressable";

const CONFIG = {
    call: {
        icon: "phone",
        color: "#14532d",
        backgroundColor: "#052e16",
    },
    location: {
        icon: "map-marker",
        color: "#22C55E",
        backgroundColor: "#12351F",
    },
} as const;

export default function InAppAlert() {
    const {
        visible,
        type,
        title,
        message,
        hide,
        redirectionUrl
    } = useInAppAlertStore();

    if (!visible) {
        return null;
    }

    const config = CONFIG[type];

    return (
        <View className="z-[9999]">
            <View
                className="overflow-hidden pt-10"
                style={{
                    backgroundColor: config.backgroundColor,
                    shadowColor: "#000",
                    shadowOpacity: 0.3,
                    shadowRadius: 12,
                    shadowOffset: {
                        width: 0,
                        height: 6,
                    },
                    elevation: 10,
                }}
            >
                <Pressable onPress={() => {
                    router.push(redirectionUrl);
                }}>
                    <View className="items-center justify-center px-4 py-3">
                        <View className="flex-row items-center justify-center">
                            <MaterialCommunityIcons
                                name={config.icon as any}
                                size={20}
                                color={'#fff'}
                            />

                            <Text
                                className="ml-2 text-[15px] font-semibold text-white"
                                numberOfLines={1}
                            >
                                {title}
                            </Text>
                        </View>

                        {message && (
                            <Text
                                className="mt-1 text-center text-[13px] text-neutral-300"
                                numberOfLines={2}
                            >
                                {message}
                            </Text>
                        )}
                    </View>
                </Pressable>

                <View
                    className="h-[2px]"
                    style={{
                        backgroundColor: config.color,
                    }}
                />
            </View>
        </View>
    );
}