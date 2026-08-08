import { View } from "react-native";

import Pressable from "../ui/Pressable";
import Text from "../ui/Text";

import { formatChatTime } from "@/src/lib/date";
import { Timestamp } from "@react-native-firebase/firestore";
import UserAvatar from "./UserAvatar";

type Props = {
    id: string;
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
    const hasUnread = unread > 0;

    return (
        <Pressable
            onPress={onPress}
            className="flex-row items-center px-1 py-3.5 border-b border-border"
        >
            {/* Avatar */}
            <View className="relative">
                <UserAvatar
                    image={image}
                    name={name}
                    size={58}
                />

                {online && (
                    <View className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 items-center justify-center rounded-full bg-background">
                        <View className="h-2.5 w-2.5 rounded-full bg-green-500" />
                    </View>
                )}
            </View>

            {/* Content */}
            <View className="ml-3.5 flex-1">
                {/* Name + time */}
                <View className="flex-row items-center">
                    <Text
                        numberOfLines={1}
                        className={`flex-1 text-[16px] tracking-[-0.1px] ${
                            hasUnread
                                ? "font-semibold text-foreground"
                                : "font-medium text-foreground"
                        }`}
                    >
                        {name}
                    </Text>

                    {time && (
                        <Text
                            className={`ml-3 text-[11px] ${
                                hasUnread
                                    ? "font-medium text-foreground"
                                    : "text-muted-foreground"
                            }`}
                        >
                            {formatChatTime(time)}
                        </Text>
                    )}
                </View>

                {/* Message + unread */}
                <View className="mt-1 flex-row items-center">
                    <Text
                        numberOfLines={1}
                        className={`flex-1 text-[13px] leading-[18px] ${
                            hasUnread
                                ? "font-medium text-foreground"
                                : "text-muted-foreground"
                        }`}
                    >
                        {subtitle}
                    </Text>

                    {hasUnread && (
                        <View className="ml-3 h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1.5">
                            <Text className="text-[10px] font-bold text-background">
                                {unread > 99 ? "99+" : unread}
                            </Text>
                        </View>
                    )}
                </View>
            </View>
        </Pressable>
    );
}
