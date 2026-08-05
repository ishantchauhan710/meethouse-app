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
import { VStack } from "../ui/Stack";
import Text from "../ui/Text";

interface Props {
    user?: User | null;
    distance: string;
    disableChat: boolean;
    onChat?: () => void;
    onClose?: () => void;
}

const UserProfileBottomSheet = forwardRef<AppBottomSheetRef, Props>(
    ({ user, distance, disableChat = false, onChat = () => { }, onClose = () => { } }, ref) => {
        const theme = useTheme();
        return (
            <AppBottomSheet ref={ref} minHeight={720}>
                {!user ? (
                    <View className="items-center py-16">
                        <Text>No profile selected.</Text>
                    </View>
                ) : (
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 24 }}
                    >
                        <VStack gap="sm">

                            {/* Hero Image */}
                            <View className="overflow-hidden rounded-md mb-4 relative">
                                <Image
                                    source={{ uri: user.profilePictureUrl }}
                                    className="h-72 w-full bg-neutral-200"
                                    resizeMode="cover"
                                />
                                <View className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/50 to-transparent" />
                                {user.emailVerified && (
                                    <View className="absolute right-3 top-3 rounded-full bg-white p-1.5 shadow-sm">
                                        <Ionicons
                                            name="checkmark-circle"
                                            size={20}
                                            color="#22C55E"
                                        />
                                    </View>
                                )}
                            </View>

                            {/* Name + Meta */}
                            <View>
                                <Text className="text-3xl font-bold text-neutral-900">
                                    {user.displayName}
                                </Text>
                                <Text className="text-base text-neutral-500">
                                    {user.age} • {user.occupation}
                                </Text>
                                <View className="mt-1 self-start rounded-full bg-neutral-100 px-2.5 py-0.5">
                                    <Text className="text-xs font-medium text-neutral-700">
                                        {distance} away
                                    </Text>
                                </View>
                            </View>

                            {/* Looking For */}
                            {!!user.lookingFor.length && (
                                <View className="flex-row flex-wrap mt-2">
                                    {user.lookingFor.map((item) => (
                                        <View
                                            key={item}
                                            className="rounded-full px-3 py-1 mr-2 mb-2 shadow-sm border border-border"
                                        >
                                            <Text className="text-xs font-semibold text-neutral-800">
                                                {item}
                                            </Text>
                                        </View>
                                    ))}
                                </View>
                            )}

                            {/* Bio */}
                            {!!user.bio && (
                                <>
                                    <Text className="text-base font-semibold mt-3 mb-1">About</Text>
                                    <Text className="text-sm leading-6 text-neutral-700 mb-4">
                                        {user.bio}
                                    </Text>
                                </>
                            )}

                            {/* Interests */}
                            {!!user.interests.length && (
                                <>
                                    <Text className="text-base font-semibold mb-1">Interests</Text>
                                    <View className="flex-row flex-wrap">
                                        {user.interests.map((interest) => (
                                            <View
                                                key={interest}
                                                className="flex-row items-center rounded-lg px-3 py-1 mr-2 mb-2 bg-white shadow-sm"
                                            >
                                                <Ionicons
                                                    name="star"
                                                    size={14}
                                                    color={theme.accent}
                                                    style={{ marginRight: 4 }}
                                                />
                                                <Text className="text-xs text-neutral-800">
                                                    {interest}
                                                </Text>
                                            </View>
                                        ))}
                                    </View>
                                </>
                            )}

                            {/* Bottom Actions */}
                            {<View className="flex-row items-center mt-6">
                                <Pressable onPress={() => onClose()}>
                                    <View className="mr-4 h-10 w-10 items-center justify-center rounded-full border border-neutral-300 bg-transparent">
                                        <Ionicons name="close" size={20} color="#666" />
                                    </View>
                                </Pressable>
                                {!disableChat && (
                                    <View className="flex-1">
                                        <Button onPress={onChat}>
                                            Send Chat Request
                                        </Button>
                                    </View>
                                )}
                            </View>}
                        </VStack>
                    </ScrollView>
                )}
            </AppBottomSheet>
        );
    }
);

UserProfileBottomSheet.displayName = "UserProfileBottomSheet";

export default UserProfileBottomSheet;
