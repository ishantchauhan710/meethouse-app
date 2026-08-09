import { useTheme } from "@/src/providers/ThemeProvider";
import { User } from "@/src/types/db";
import { Ionicons } from "@expo/vector-icons";
import React, { forwardRef } from "react";
import { Image, ScrollView, View } from "react-native";

import AppBottomSheet, {
    AppBottomSheetRef,
} from "../ui/AppBottomSheet";
import Button from "../ui/Button";
import Pressable from "../ui/Pressable";
import { HStack, VStack } from "../ui/Stack";
import Text from "../ui/Text";

interface Props {
    user?: User | null;
    distance: string;
    disableChat: boolean;
    onChat?: () => void;
    onClose?: () => void;
}

const UserProfileBottomSheet = forwardRef<
    AppBottomSheetRef,
    Props
>(
    (
        {
            user,
            distance,
            disableChat = false,
            onChat = () => {},
            onClose = () => {},
        },
        ref,
    ) => {
        const theme = useTheme();

        return (
            <AppBottomSheet
                ref={ref}
                onClose={onClose}
            >
                {!user ? (
                    <View className="items-center justify-center py-16">
                        <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-muted">
                            <Ionicons
                                name="person-outline"
                                size={24}
                                color={theme.mutedForeground}
                            />
                        </View>

                        <Text className="text-base font-semibold text-foreground">
                            No profile selected
                        </Text>

                        <Text className="mt-1 text-sm text-muted-foreground">
                            Select a profile to view their details.
                        </Text>
                    </View>
                ) : (
                    <View className="flex-1">
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={{
                                paddingBottom: disableChat
                                    ? 24
                                    : 100,
                            }}
                        >
                            {/* Hero */}
                            <View className="relative overflow-hidden rounded-[28px]">
                                <Image
                                    source={{
                                        uri: user.profilePictureUrl,
                                    }}
                                    className="h-[420px] w-full bg-muted"
                                    resizeMode="cover"
                                />

                                {/* Image gradient */}
                                <View
                                    className="absolute bottom-0 left-0 right-0 h-36"
                                    style={{
                                        backgroundColor:
                                            "rgba(0,0,0,0.28)",
                                    }}
                                />

                                {/* Close */}
                                <Pressable
                                    onPress={onClose}
                                    className="absolute left-4 top-4 h-10 w-10 items-center justify-center rounded-full bg-black/40"
                                >
                                    <Ionicons
                                        name="close"
                                        size={22}
                                        color="white"
                                    />
                                </Pressable>

                                {/* Verified */}
                                {user.accountVerified && (
                                    <View className="absolute right-4 top-4 flex-row items-center rounded-full bg-white px-3 py-1.5">
                                        <Ionicons
                                            name="checkmark-circle"
                                            size={17}
                                            color="#3B82F6"
                                        />

                                        <Text className="ml-1 text-xs font-semibold text-neutral-800">
                                            Verified
                                        </Text>
                                    </View>
                                )}

                                {/* Distance */}
                                <View className="absolute bottom-4 left-4 flex-row items-center rounded-full bg-black/45 px-3 py-1.5">
                                    <Ionicons
                                        name="location-outline"
                                        size={14}
                                        color="white"
                                    />

                                    <Text className="ml-1 text-xs font-medium text-white">
                                        {distance} away
                                    </Text>
                                </View>
                            </View>

                            {/* Name */}
                            <VStack
                                gap="xs"
                                className="mt-5"
                            >
                                <HStack
                                    align="center"
                                    gap="xs"
                                >
                                    <Text className="text-[30px] font-bold tracking-[-0.6px] text-foreground">
                                        {user.displayName}
                                    </Text>

                                    {user.accountVerified && (
                                        <Ionicons
                                            name="checkmark-circle"
                                            size={21}
                                            color="#3B82F6"
                                        />
                                    )}
                                </HStack>

                                <HStack
                                    align="center"
                                    gap="xs"
                                >
                                    <Text className="text-[15px] text-muted-foreground">
                                        {user.age}
                                    </Text>

                                    {user.occupation && (
                                        <>
                                            <View className="h-1 w-1 rounded-full bg-muted-foreground" />

                                            <Text className="text-[15px] text-muted-foreground">
                                                {user.occupation}
                                            </Text>
                                        </>
                                    )}
                                </HStack>
                            </VStack>

                            {/* Looking For */}
                            {!!user.lookingFor?.length && (
                                <VStack
                                    gap="sm"
                                    className="mt-7"
                                >
                                    <Text className="text-[15px] font-bold text-foreground">
                                        Looking for
                                    </Text>

                                    <View className="flex-row flex-wrap">
                                        {user.lookingFor.map(
                                            (item) => (
                                                <View
                                                    key={item}
                                                    className="mb-2 mr-2 rounded-full border border-border bg-muted px-4 py-2"
                                                >
                                                    <Text className="text-[13px] font-medium text-foreground">
                                                        {item}
                                                    </Text>
                                                </View>
                                            ),
                                        )}
                                    </View>
                                </VStack>
                            )}

                            {/* About */}
                            {!!user.bio && (
                                <VStack
                                    gap="sm"
                                    className="mt-6"
                                >
                                    <Text className="text-[15px] font-bold text-foreground">
                                        About
                                    </Text>

                                    <Text className="text-[15px] leading-6 text-muted-foreground">
                                        {user.bio}
                                    </Text>
                                </VStack>
                            )}

                            {/* Interests */}
                            {!!user.interests?.length && (
                                <VStack
                                    gap="sm"
                                    className="mt-7"
                                >
                                    <Text className="text-[15px] font-bold text-foreground">
                                        Interests
                                    </Text>

                                    <View className="flex-row flex-wrap">
                                        {user.interests.map(
                                            (interest) => (
                                                <View
                                                    key={interest}
                                                    className="mb-2 mr-2 flex-row items-center rounded-full border border-border bg-background px-4 py-2"
                                                >
                                                    <Ionicons
                                                        name="heart-outline"
                                                        size={14}
                                                        color={
                                                            theme.primary
                                                        }
                                                    />

                                                    <Text className="ml-1.5 text-[13px] font-medium text-foreground">
                                                        {interest}
                                                    </Text>
                                                </View>
                                            ),
                                        )}
                                    </View>
                                </VStack>
                            )}
                        </ScrollView>

                        {/* Bottom Action */}
                        {!disableChat && (
                            <View
                                className="absolute bottom-0 left-0 right-0 px-4 pb-4 pt-3"
                                style={{
                                    backgroundColor:
                                        theme.background,
                                    borderTopWidth: 1,
                                    borderTopColor:
                                        theme.border,
                                }}
                            >
                                <Button
                                    onPress={onChat}
                                    className="h-14 rounded-full"
                                >
                                    <HStack
                                        align="center"
                                        justify="center"
                                        gap="sm"
                                    >
                                        <Ionicons
                                            name="chatbubble-ellipses"
                                            size={19}
                                            color="white"
                                        />

                                        <Text className="text-[15px] font-bold text-white">
                                            Send Chat Request
                                        </Text>
                                    </HStack>
                                </Button>
                            </View>
                        )}
                    </View>
                )}
            </AppBottomSheet>
        );
    },
);

UserProfileBottomSheet.displayName =
    "UserProfileBottomSheet";

export default UserProfileBottomSheet;