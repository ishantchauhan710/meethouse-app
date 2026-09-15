import { HStack, VStack } from "@/src/components/ui/Stack";
import Text from "@/src/components/ui/Text";
import { useTheme } from "@/src/providers/ThemeProvider";
import { ProfileVisit, User } from "@/src/types/db";
import { getRelativeTime } from "@/src/util/date";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useRef } from "react";
import { View } from "react-native";
import { AppBottomSheetRef } from "../ui/AppBottomSheet";

type Props = {
    visit: ProfileVisit;
    user: User;
};

export default function ProfileViewCard({ visit, user }: Props) {
    const theme = useTheme();

    const isAnonymousBrowsingMode = user.ghostMode === true;

    const profileSheetRef = useRef<AppBottomSheetRef>(null);

    function openProfile() {
        if (isAnonymousBrowsingMode) return;
        router.push(`/profile/${user.id}`);
    }

    return (
        <>
            <View className="px-1 py-3 border-b border-border">
                <HStack align="start" gap="md">

                    {/* Avatar */}
                    <View className="relative">
                        <Image
                            source={
                                isAnonymousBrowsingMode
                                    ? require("@/assets/images/avatar-placeholder.png")
                                    : user.profilePictureUrl
                                        ? { uri: user.profilePictureUrl }
                                        : require("@/assets/images/avatar-placeholder.png")
                            }
                            style={{
                                width: 52,
                                height: 52,
                                borderRadius: 29,
                                borderWidth: 1,
                                borderColor: theme.border,
                            }}
                            contentFit="cover"
                        />
                    </View>

                    <VStack gap="none" className="min-w-0 flex-1">
                        <HStack align="center" className="min-w-0 pr-1">
                            <Text
                                numberOfLines={1}
                                className="flex-1 text-lg font-semibold"
                            >
                                {isAnonymousBrowsingMode ? "Someone" : user.displayName}
                            </Text>

                            <Text className="ml-2 text-sm text-muted-foreground/70">
                                {getRelativeTime(visit.lastVisitedAt?.toDate())}
                            </Text>
                        </HStack>

                        <HStack align="center" gap="xs" className="mt-0.5">
                            <Ionicons
                                name="eye-outline"
                                size={15}
                                color="#71717A"
                            />

                            <Text className="text-sm text-foreground/75">
                                {isAnonymousBrowsingMode
                                    ? `Someone viewed your profile`
                                    : "Viewed your profile"}
                            </Text>
                        </HStack>
                    </VStack>
                </HStack>
            </View>
        </>
    );
}