import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useRef } from "react";

import UserAvatar from "./UserAvatar";

import {
    AppBottomSheetRef,
} from "../ui/AppBottomSheet";
import Pressable from "../ui/Pressable";
import { HStack, VStack } from "../ui/Stack";
import Text from "../ui/Text";

import { formatLastSeen } from "@/src/lib/date";
import { usePresenceStore } from "@/src/store/presence";
import { User } from "@/src/types/db";
import LiveLocationSheet from "../sheets/LiveLocationSheet";

type Props = {
    user?: User;
    typing?: boolean;
    chatId?: string;
};

export default function ChatHeader({ user, typing, chatId }: Props) {
    const router = useRouter();

    const locationSheetRef = useRef<AppBottomSheetRef>(null);

    const online = usePresenceStore(
        (state) => (user?.id ? state.users[user.id]?.online : false) ?? false
    );

    const lastSeen = usePresenceStore(
        (state) => (user?.id ? state.users[user.id]?.lastSeen : 0) ?? 0
    );

    return (
        <>
            <HStack className="items-center border-b border-neutral-200 px-4 py-4 dark:border-border">
                <Pressable
                    onPress={() => router.back()}
                    className="h-10 w-10 items-center justify-center rounded-full"
                >
                    <Ionicons
                        name="arrow-back"
                        size={22}
                        color="#525252"
                    />
                </Pressable>

                <UserAvatar
                    image={user?.profilePictureUrl}
                    size={42}
                    userId={user?.id}
                />

                <VStack gap="sm" className="justify-center">
                    <Text className="font-semibold">
                        {user?.displayName}
                    </Text>

                    <Text className="text-xs text-neutral-500">
                        {typing
                            ? "Typing..."
                            : online
                                ? "Online"
                                : lastSeen
                                    ? formatLastSeen(lastSeen)
                                    : "Offline"}
                    </Text>
                </VStack>

                <HStack className="flex-1 justify-end">
                    <Pressable
                        onPress={() => locationSheetRef.current?.present()}
                        className="h-10 w-10 items-center justify-center rounded-full"
                    >
                        <Ionicons
                            name="location-outline"
                            size={22}
                            color="#525252"
                        />
                    </Pressable>
                </HStack>
            </HStack>

            <LiveLocationSheet
                ref={locationSheetRef}
                onOpen={() => {
                    router.push(`/live-location/${chatId}`);
                }}
            />
        </>
    );
}