import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { View } from "react-native";

import { Message, User } from "@/src/types/db";

import { useTheme } from "@/src/providers/ThemeProvider";
import { router } from "@/src/util/router";
import Pressable from "../ui/Pressable";
import Text from "../ui/Text";

type Props = {
    message: Message;
    mine: boolean;
    showSeen?: boolean;
    seen?: boolean;
    user?: User | null;
    chatId?: string;
    showAvatar?: boolean;
};

export default function MessageBubble({
    message,
    mine,
    showSeen,
    seen,
    user,
    chatId,
    showAvatar = true,
}: Props) {
    const time = (() => {
        if (!message.createdAt) return "";

        const date =
            message.createdAt instanceof Date
                ? message.createdAt
                : message.createdAt.toDate();

        return date.toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit",
        });
    })();

    /* ---------------------------------------------
     * CALL MESSAGE
     * --------------------------------------------- */
    if (message.type === "call") {
        return (
            <View
                className={`w-full px-4 ${mine ? "items-end" : "items-start"
                    }`}
            >
                <View
                    className={`min-w-[200px] max-w-[82%] overflow-hidden rounded-[22px] ${mine
                        ? "bg-violet-50"
                        : "bg-primary"
                        }`}
                >
                    {/* Main call row */}
                    <View className="flex-row items-center px-4 py-3.5">
                        {/* Call icon */}
                        <View
                            className={`h-11 w-11 items-center justify-center rounded-full ${mine
                                ? "bg-violet-100"
                                : "bg-white/15"
                                }`}
                        >
                            <Ionicons
                                name="call"
                                size={20}
                                color={mine ? "#7C3AED" : "white"}
                            />
                        </View>

                        {/* Text */}
                        <Pressable className="ml-3 items-start flex-1" onPress={() => {
                            router.replace(
                                `/room/${chatId}`,
                            );
                        }}>
                            <View className="items-start flex-1">
                                <Text
                                    className={`text-[15px] font-semibold ${mine
                                        ? "text-foreground"
                                        : "text-white"
                                        }`}
                                >
                                    {mine ? "Voice call" : "Incoming call"}
                                </Text>
                                <View className="w-full flex-row items-center justify-between">
                                    <Text
                                        className={`text-[12px] ${mine
                                            ? "text-muted-foreground"
                                            : "text-white/70"
                                            }`}
                                    >
                                        Tap to call
                                    </Text>

                                    <Text
                                        className={`text-[10px] ${mine
                                            ? "text-foreground/50"
                                            : "text-white/60"
                                            }`}
                                    >
                                        {time}
                                    </Text>
                                </View>
                            </View>
                        </Pressable>




                    </View>

                </View>
            </View>
        );
    }

    /* ---------------------------------------------
     * NORMAL MESSAGE
     * --------------------------------------------- */

    const theme = useTheme()

    return (
        <View
            className={`w-full px-4 ${mine ? "items-end" : "items-start"
                }`}
        >
            <View
                className={`max-w-[82%] flex-row ${mine
                    ? "flex-row-reverse"
                    : "flex-row"
                    }`}
            >
                {/* Avatar */}
                {!mine && showAvatar && (
                    <View
                        className={`mr-2.5 w-8 justify-end ${showAvatar
                            ? ""
                            : "opacity-0"
                            }`}
                    >
                        {showAvatar && user ? (
                            <Pressable
                                onPress={() =>
                                    router.push(
                                        `/profile/${user.id}`
                                    )
                                }
                                className="h-[30px] w-[30px]"
                            >
                                {user.profilePictureUrl ? (
                                    <Image
                                        source={{
                                            uri: user.profilePictureUrl,
                                        }}
                                        style={{
                                            width: 30,
                                            height: 30,
                                            borderRadius: 15,
                                        }}
                                        contentFit="cover"
                                    />
                                ) : (
                                    <View className="h-[30px] w-[30px] items-center justify-center rounded-full bg-neutral-200">
                                        <Ionicons
                                            name="person"
                                            size={15}
                                            color="#737373"
                                        />
                                    </View>
                                )}
                            </Pressable>
                        ) : showAvatar ? (
                            <View className="h-[30px] w-[30px] items-center justify-center rounded-full bg-neutral-200">
                                <Ionicons
                                    name="person"
                                    size={15}
                                    color="#737373"
                                />
                            </View>
                        ) : null}
                    </View>
                )}

                {/* Message */}
                <View
                    className={`${mine
                        ? "rounded-[22px] rounded-br-[7px] bg-violet-50"
                        : "rounded-[22px] rounded-bl-[7px] bg-primary"
                        } px-4 py-3`}
                >
                    <Text
                        selectable
                        className={`text-[15px] leading-[21px] ${mine
                            ? "text-foreground"
                            : "text-white"
                            }`}
                    >
                        {message.text ?? ""}
                    </Text>

                    {/* Time + Seen */}
                    {time ? (
                        <View
                            className={`mt-1 flex-row items-center ${mine
                                ? "justify-end"
                                : "justify-start"
                                }`}
                        >
                            <Text
                                className={`text-[10px] ${mine
                                    ? "text-foreground/60"
                                    : "text-white"
                                    }`}
                            >
                                {time}
                            </Text>

                            {mine && showSeen && (
                                <View className="ml-1">
                                    <Ionicons
                                        name={
                                            seen
                                                ? "checkmark-done"
                                                : "checkmark-outline"
                                        }
                                        size={13}
                                        color={
                                            seen
                                                ? "#3B82F6"
                                                : theme.foreground
                                        }
                                    />
                                </View>
                            )}
                        </View>
                    ) : null}
                </View>
            </View>
        </View>
    );
}