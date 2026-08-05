import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";

import Pressable from "../ui/Pressable";
import Text from "../ui/Text";

type Props = {
    title: string;
    subtitle: string;
    onPress?: () => void;
};

export default function ChatSectionCard({
    title,
    subtitle,
    onPress,
}: Props) {
    return (
        <Pressable
            onPress={onPress}
            className="flex-row items-center justify-between rounded-sm bg-card px-5 py-4"
        >
            <View>
                <Text className="text-base font-semibold">
                    {title}
                </Text>

                <Text className="mt-1 text-muted-foreground">
                    {subtitle}
                </Text>
            </View>

            <Ionicons
                name="chevron-forward"
                size={22}
            />
        </Pressable>
    );
}