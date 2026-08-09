import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRef } from "react";
import { View } from "react-native";

import { Message, User } from "@/src/types/db";

import UserProfileBottomSheet from "../sheets/UserProfileBottomSheet";
import { AppBottomSheetRef } from "../ui/AppBottomSheet";
import Pressable from "../ui/Pressable";
import Text from "../ui/Text";

type Props = {
    message: Message;
    mine: boolean;
    showSeen?: boolean;
    seen?: boolean;
    user?: User | null;
    showAvatar?: boolean;
};

export default function MessageBubble({
    message,
    mine,
    showSeen,
    seen,
    user,
    showAvatar = true,
}: Props) {
    const profileSheetRef = useRef<AppBottomSheetRef>(null);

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

    return (
        <>
            <View
                className={`w-full px-4 ${
                    mine ? "items-end" : "items-start"
                }`}
            >
                <View
                    className={`max-w-[82%] flex-row ${
                        mine
                            ? "flex-row-reverse"
                            : "flex-row"
                    }`}
                >
                    {/* Avatar */}
                    {!mine && (
                        <View
                            className={`mr-2.5 w-8 justify-end ${
                                showAvatar ? "" : "opacity-0"
                            }`}
                        >
                            {showAvatar && user ? (
                                <Pressable
                                    onPress={() =>
                                        profileSheetRef.current?.present()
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
                        className={`${
                            mine
                                ? "rounded-[22px] rounded-br-[7px] bg-primary"
                                : "rounded-[22px] rounded-bl-[7px] bg-neutral-100"
                        } px-4 py-3`}
                    >
                        <Text
                            selectable
                            className={`text-[15px] leading-[21px] ${
                                mine
                                    ? "text-white"
                                    : "text-neutral-900"
                            }`}
                        >
                            {message.text ?? ""}
                        </Text>

                        {/* Time + Seen */}
                        {time ? (
                            <View
                                className={`mt-1 flex-row items-center ${
                                    mine
                                        ? "justify-end"
                                        : "justify-start"
                                }`}
                            >
                                <Text
                                    className={`text-[10px] ${
                                        mine
                                            ? "text-white/60"
                                            : "text-neutral-400"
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
                                                    : "checkmark"
                                            }
                                            size={13}
                                            color={
                                                seen
                                                    ? "#ffffff"
                                                    : "rgba(255,255,255,0.55)"
                                            }
                                        />
                                    </View>
                                )}
                            </View>
                        ) : null}
                    </View>
                </View>
            </View>

            {/* Profile */}
            <UserProfileBottomSheet
                ref={profileSheetRef}
                user={user}
                distance="Nearby"
                disableChat
                onClose={() =>
                    profileSheetRef.current?.dismiss()
                }
            />
        </>
    );
}