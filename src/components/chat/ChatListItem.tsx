import { View } from "react-native";

import Pressable from "../ui/Pressable";
import Text from "../ui/Text";

import { formatChatTime } from "@/src/lib/date";
import { Timestamp } from "@react-native-firebase/firestore";
import UserAvatar from "./UserAvatar";

type Props = {
    image: string;
    name: string;
    subtitle: string;
    time: Timestamp | undefined;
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
            className="flex-row items-center bg-card border-b border-border px-4 py-3"
        >
            <UserAvatar
                image={image}
                online={online}
            />

            <View className="ml-3 flex-1">
                <View className="flex-row items-center">
                    <Text
                        numberOfLines={1}
                        className="flex-1 text-base font-semibold"
                    >
                        {name}
                    </Text>

                    <Text className="ml-2 text-xs text-muted-foreground">
                        {formatChatTime(time)}
                    </Text>
                </View>

                <View className="mt-1 flex-row items-center">
                    <Text
                        numberOfLines={1}
                        className="flex-1 text-sm text-muted-foreground"
                    >
                        {subtitle}
                    </Text>

                    {unread > 0 && (
                        <View className="ml-2 h-6 min-w-6 items-center justify-center rounded-full bg-primary px-2">
                            <Text className="text-xs font-bold text-primary-foreground">
                                {unread > 99 ? "99+" : unread}
                            </Text>
                        </View>
                    )}
                </View>
            </View>
        </Pressable>
    );
}