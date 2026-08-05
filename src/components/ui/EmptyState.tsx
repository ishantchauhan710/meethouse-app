import { AppIcon } from "@/src/types/app";
import { Ionicons } from "@expo/vector-icons";

import { View } from "react-native";
import { VStack } from "./Stack";
import Text from "./Text";

type EmptyStateProps = {
    icon: AppIcon;
    title: string;
    description: string;
};

export default function EmptyState({
    icon,
    title,
    description,
}: EmptyStateProps) {
    return (
        <VStack
            className="flex-1 items-center justify-center p-8"
            gap="sm"
        >
            <View className="flex-row items-center justify-center">
                <Ionicons
                    name={icon}
                    size={64}
                    className="text-muted-foreground"
                />
            </View>

            <Text className="text-center text-xl font-semibold">
                {title}
            </Text>

            <Text className="text-center text-muted-foreground">
                {description}
            </Text>
        </VStack>
    );
}