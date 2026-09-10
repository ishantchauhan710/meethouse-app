import { View } from "react-native";

import Pressable from "../ui/Pressable";
import Text from "../ui/Text";
import UserAvatar from "./UserAvatar";

type Props = {
    image: string;
    name: string;
    onUnblock: () => void;
};

export default function BlockedUserListItem({
    image,
    name,
    onUnblock,
}: Props) {
    return (
        <View className="flex-row items-center border-b border-border px-1 py-3.5">
            {/* Avatar */}
            <UserAvatar
                image={image}
                userId={undefined}
                size={52}
            />

            {/* Name */}
            <View className="ml-3.5 flex-1">
                <Text
                    numberOfLines={1}
                    className="text-lg font-medium text-foreground"
                >
                    {name}
                </Text>

                <Text className="mt-1 text-sm text-muted-foreground">
                    Blocked
                </Text>
            </View>

            {/* Unblock */}
            <Pressable
                onPress={onUnblock}
                className="rounded-full bg-primary px-4 py-2"
            >
                <Text className="text-sm font-semibold text-white">
                    Unblock
                </Text>
            </Pressable>
        </View>
    );
}