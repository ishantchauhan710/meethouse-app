import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useRef } from "react";
import { View } from "react-native";

import { usePresenceStore } from "@/src/store/presence";
import { User } from "@/src/types/db";
import { formatLastSeen } from "@/src/util/date";

import LiveLocationSheet from "../sheets/LiveLocationSheet";
import UserProfileBottomSheet from "../sheets/UserProfileBottomSheet";
import { AppBottomSheetRef } from "../ui/AppBottomSheet";
import Pressable from "../ui/Pressable";
import Text from "../ui/Text";
import UserAvatar from "./UserAvatar";

type Props = {
    user?: User;
    typing?: boolean;
    chatId?: string;
    onMoreClick?: () => void;
};

export default function ChatHeader({
    user,
    typing,
    chatId,
    onMoreClick,
}: Props) {
    const router = useRouter();

    const locationSheetRef = useRef<AppBottomSheetRef>(null);
    const profileSheetRef = useRef<AppBottomSheetRef>(null);

    const presence = usePresenceStore(
        (state) =>
            user?.id
                ? state.users[user.id]
                : undefined,
    );

    const online = presence?.online ?? false;
    const lastSeen = presence?.lastSeen ?? 0;

    const status = typing
        ? "Typing..."
        : online
            ? "Active now"
            : lastSeen
                ? formatLastSeen(lastSeen)
                : "Offline";

    return (
        <>
            <View className="border-none border-border">
                <View className="mt-8 flex-row items-center px-4 py-4">
                    {/* Back */}
                    <Pressable
                        onPress={() => router.back()}
                        className="mr-2 h-10 w-10 items-center justify-center rounded-full active:bg-neutral-100"
                    >
                        <Ionicons
                            name="arrow-back"
                            size={24}
                            color="#171717"
                        />
                    </Pressable>

                    {/* Profile */}
                    <Pressable
                        onPress={() =>
                            // profileSheetRef.current?.present()
                            router.push(`/profile/${user?.id}`)
                        }
                        className="flex-1 flex-row items-center"
                    >
                        <View className="relative">
                            <UserAvatar
                                image={user?.profilePictureUrl}
                                size={46}
                            // userId={user?.id}
                            />
                        </View>

                        {/* User info */}
                        <View className="ml-3 flex-1">
                            <Text
                                numberOfLines={1}
                                className="text-[16px] font-semibold leading-5"
                            >
                                {user?.displayName || "Unknown"}
                            </Text>

                            <View className="mt-0.5 flex-row items-center">
                                {typing ? (
                                    <>
                                        <View className="mr-1.5 h-1.5 w-1.5 rounded-full bg-primary" />

                                        <Text className="text-[12px] font-medium text-primary">
                                            Typing...
                                        </Text>
                                    </>
                                ) : online ? (
                                    <>
                                        <View className="mr-1.5 h-1.5 w-1.5 rounded-full bg-green-500" />

                                        <Text className="text-[12px] font-medium text-green-600">
                                            Active now
                                        </Text>
                                    </>
                                ) : (
                                    <Text className="text-[12px] text-neutral-500">
                                        {status}
                                    </Text>
                                )}
                            </View>
                        </View>
                    </Pressable>

                    {/* Location */}
                    <Pressable
                        onPress={() => locationSheetRef.current?.present()}
                        className="ml-2 h-10 w-10 items-center justify-center rounded-full"
                    >
                        <Ionicons
                            name="compass-outline"
                            size={28}
                            color="#262626"
                        />
                    </Pressable>

                    {/* Call Icon */}
                    <Pressable
                        onPress={() => {
                            router.push('/room/ishant_test123')
                        }}
                        className="ml-2 h-10 w-10 items-center justify-center rounded-full active:bg-neutral-100"
                    >
                        <Ionicons
                            name="call-outline"
                            size={24}
                            color="#262626"
                        />
                    </Pressable>

                    {/* More */}
                    <Pressable
                        onPress={() => {
                            onMoreClick?.();
                        }}
                        className="ml-1 h-10 w-10 items-center justify-center rounded-full active:bg-neutral-100"
                    >
                        <Ionicons
                            name="ellipsis-vertical"
                            size={24}
                            color="#262626"
                        />
                    </Pressable>


                </View>
            </View>

            {/* User Profile */}
            <UserProfileBottomSheet
                ref={profileSheetRef}
                user={user}
                distance="Nearby"
                disableChat
                onClose={() =>
                    profileSheetRef.current?.dismiss()
                }
            />

            {/* Live Location */}
            <LiveLocationSheet
                ref={locationSheetRef}
                onOpen={() => {
                    if (chatId) {
                        router.push(
                            `/live-location/${chatId}`,
                        );
                    }
                }}
            />
        </>
    );
}