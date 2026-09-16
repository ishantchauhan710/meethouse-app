import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";

import Pressable from "../ui/Pressable";
import Text from "../ui/Text";

import { formatChatTime } from "@/src/util/date";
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
    onBlock?: () => void;
    onArchive?: () => void;
};

export default function ChatListItem({
    image,
    name,
    subtitle,
    time,
    unread = 0,
    online = false,
    onPress,
    onBlock,
    onArchive,
}: Props) {
    const hasUnread = unread > 0;

    const renderRightActions = () => (
        <View className="flex-row z-10">
            <Pressable
                onPress={onBlock}
                className="w-[90px] bg-red-400 items-center justify-center bg-destructive"
            >
                <Ionicons
                    name="ban-outline"
                    size={22}
                    color="white"
                />

                <Text className="mt-1 text-sm font-semibold text-white">
                    Block
                </Text>
            </Pressable>
            <Pressable
                onPress={onArchive}
                className="w-[90px] bg-red-400 items-center justify-center bg-destructive"
            >
                <Ionicons
                    name="archive-outline"
                    size={22}
                    color="white"
                />

                <Text className="mt-1 text-sm font-semibold text-white">
                    Archive
                </Text>
            </Pressable>
        </View>
    );

    const content = (
        <Pressable
            onPress={onPress}
            className="flex-row items-center border-b border-border px-1 py-3.5"
        >
            {/* Avatar */}
            <View className="relative">d
                <UserAvatar
                    image={image}
                    name={name}
                    size={52}
                />

                {online && (
                    <View className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 items-center justify-center rounded-full bg-background">
                        <View className="h-2.5 w-2.5 rounded-full bg-green-500" />
                    </View>
                )}
            </View>

            {/* Content */}
            <View className="ml-3.5 flex-1">
                <View className="flex-row items-center">
                    <Text
                        numberOfLines={1}
                        className={`flex-1 text-lg tracking-[-0.1px] ${hasUnread
                            ? "font-semibold text-foreground"
                            : "font-medium text-foreground"
                            }`}
                    >
                        {name}
                    </Text>

                    {time && (
                        <Text
                            className={`ml-3 text-sm ${hasUnread
                                ? "font-medium text-foreground"
                                : "text-muted-foreground"
                                }`}
                        >
                            {formatChatTime(time)}
                        </Text>
                    )}
                </View>

                <View className="mt-1 flex-row items-center">
                    <Text
                        numberOfLines={1}
                        className={`flex-1 text-base ${hasUnread
                            ? "font-medium text-foreground"
                            : "text-muted-foreground"
                            }`}
                    >
                        {subtitle}
                    </Text>

                    {hasUnread && (
                        <View className="ml-3 h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5">
                            <Text className="text-[10px] font-bold text-white">
                                {unread > 99
                                    ? "99+"
                                    : unread}
                            </Text>
                        </View>
                    )}
                </View>
            </View>
        </Pressable>
    );

    if (!onBlock) {
        return content;
    }

    return (
        <Swipeable
            // renderRightActions={renderRightActions}
            // overshootRight={false}
        >
            {content}
        </Swipeable>
    );
}