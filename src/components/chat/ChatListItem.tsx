import { View } from "react-native";

import Pressable from "../ui/Pressable";
import Text from "../ui/Text";

import UserAvatar from "./UserAvatar";

type Props = {
    image: string;
    name: string;
    subtitle: string;
    time: string;
    unread?: number;
    online?: boolean;
    onPress?: () => void;
};

export default function ChatListItem({
    image,
    name,
    subtitle,
    time,
    unread = 0,
    online = false,
    onPress,
}: Props) {
    return (
        <Pressable
            onPress={onPress}
            className="flex-row items-center border-b border-border bg-card px-4 py-4"
        >
            <UserAvatar
                image={image}
                online={online}
            />

            <View className="ml-4 flex-1">
                <Text className="text-base font-semibold">
                    {name}
                </Text>

                <Text
                    numberOfLines={1}
                    className="mt-1 text-muted-foreground"
                >
                    {subtitle}
                </Text>
            </View>

            <View className="items-end">
                <Text className="text-xs text-muted-foreground">
                    {time}
                </Text>

                {unread > 0 && (
                    <View className="mt-2 min-h-6 min-w-6 items-center justify-center rounded-full bg-primary px-2">
                        <Text className="text-xs font-bold text-primary-foreground">
                            {unread}
                        </Text>
                    </View>
                )}
            </View>
        </Pressable>
    );
}