import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { View } from "react-native";

import AppScreen from "../components/ui/AppScreen";
import Pressable from "../components/ui/Pressable";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { useTheme } from "../providers/ThemeProvider";
import { useUserStore } from "../store/user";

type MenuItemProps = {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    onPress: () => void;
    danger?: boolean;
    trailing?: React.ReactNode;
};

function MenuItem({
    icon,
    title,
    subtitle,
    onPress,
    danger = false,
    trailing,
}: MenuItemProps) {
    return (
        <Pressable
            onPress={onPress}
            className="flex-row items-center py-4"
        >
            <View
                className={`h-11 w-11 items-center justify-center rounded-full ${danger ? "bg-red-500/10" : "bg-muted"
                    }`}
            >
                <Ionicons
                    name={icon}
                    size={21}
                    color={danger ? "#ef4444" : undefined}
                />
            </View>

            <View className="ml-4 flex-1">
                <Text
                    className={`text-[16px] font-semibold ${danger
                            ? "text-red-500"
                            : "text-foreground"
                        }`}
                >
                    {title}
                </Text>

                {subtitle && (
                    <Text className="mt-0.5 text-[13px] text-muted-foreground">
                        {subtitle}
                    </Text>
                )}
            </View>

            {trailing ?? (
                <Ionicons
                    name="chevron-forward"
                    size={19}
                    className="text-muted-foreground"
                />
            )}
        </Pressable>
    );
}

export default function ProfileScreen() {
    const { user } = useUserStore();

    const name = user?.displayName || "Your Profile";
    const age = user?.age ? `, ${user.age}` : "";

    function openEditProfile() {
        router.push("/profile/edit");
    }

    function openPremium() {
        router.push("/premium");
    }

    function openBlockList() {
        router.push("/profile/block-list");
    }

    function openContactSync() {
        router.push("/profile/sync-contacts");
    }

    function openVerification() {
        router.push("/profile/selfie-verification");
    }

    function openCrisisHotline() {
        router.push("/profile/crisis-hotline");
    }

    const theme = useTheme()

    return (
        <AppScreen
            showHeader
            scrollable
            padding
        >
            <VStack
                gap="none"
                className="pb-10"
            >
                {/* Profile */}
                {/* Profile Hero */}
                <VStack
                    align="center"
                    gap="md"
                    className="pt-2"
                >
                    {/* Avatar */}
                    <View className="relative">
                        <View className="overflow-hidden rounded-[68px]">
                            <Image
                                source={
                                    user?.profilePictureUrl
                                        ? { uri: user.profilePictureUrl }
                                        : require("@/assets/images/avatar-placeholder.png")
                                }
                                style={{
                                    width: 128,
                                    height: 128,
                                }}
                                contentFit="cover"
                            />
                        </View>

                        {/* Edit */}
                        <Pressable
                            onPress={openEditProfile}
                            className="absolute bottom-1 right-1 h-10 w-10 items-center justify-center rounded-full border-[3px] border-background bg-foreground"
                        >
                            <Ionicons
                                name="pencil"
                                size={16}
                                color="white"
                            />
                        </Pressable>
                    </View>

                    {/* Name */}
                    <HStack
                        align="center"
                        gap="xs"
                        className="mt-1"
                    >
                        <Text className="text-[28px] font-bold tracking-[-0.5px] text-foreground">
                            {name}
                            {age}
                        </Text>

                        {/* Verification */}
                        {user?.isVerified && (
                            <View className="h-[22px] w-[22px] items-center justify-center rounded-full bg-blue-500">
                                <Ionicons
                                    name="checkmark"
                                    size={14}
                                    color="white"
                                />
                            </View>
                        )}
                    </HStack>

                    {/* Profile action */}
                    <Pressable
                        onPress={openEditProfile}
                        className="flex-row items-center rounded-full bg-muted px-4 py-2"
                    >
                        <Ionicons
                            name="pencil-outline"
                            size={15}
                            color={theme.foreground}
                        />

                        <Text className="ml-1.5 text-[13px] font-semibold text-foreground">
                            Edit profile
                        </Text>
                    </Pressable>
                </VStack>
                ```


                {/* Premium */}
                <Pressable
                    onPress={openPremium}
                    className="mt-8 overflow-hidden rounded-3xl bg-foreground px-5 py-5"
                >
                    <HStack
                        align="center"
                        gap="md"
                    >
                        <View className="h-11 w-11 items-center justify-center rounded-full bg-white/10">
                            <MaterialCommunityIcons
                                name="crown"
                                size={23}
                                color="#fbbf24"
                            />
                        </View>

                        <View className="flex-1">
                            <Text className="text-xl font-bold text-background">
                                Upgrade to Premium
                            </Text>

                            <Text className="mt-1 text-[13px] text-background">
                                Get more visibility and unlock premium features
                            </Text>
                        </View>

                        <Ionicons
                            name="arrow-forward"
                            size={21}
                            color="white"
                        />
                    </HStack>
                </Pressable>

                {/* Account */}
                <VStack
                    gap="none"
                    className="mt-9"
                >
                    <Text className="mb-2 px-1 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Profile
                    </Text>

                    <MenuItem
                        icon="person-outline"
                        title="Edit Profile"
                        subtitle="Photos, bio and personal details"
                        onPress={openEditProfile}
                    />

                    <View className="ml-[60px] h-px bg-border/50" />

                    <MenuItem
                        icon="shield-checkmark-outline"
                        title="Selfie Verification"
                        subtitle="Verify your identity with a selfie"
                        onPress={openVerification}
                    />
                </VStack>

                {/* Connections */}
                <VStack
                    gap="none"
                    className="mt-8"
                >
                    <Text className="mb-2 px-1 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Connections
                    </Text>

                    <MenuItem
                        icon="people-outline"
                        title="Sync Contacts"
                        subtitle="Find people you already know"
                        onPress={openContactSync}
                    />

                    <View className="ml-[60px] h-px bg-border/50" />

                    <MenuItem
                        icon="ban-outline"
                        title="Block List"
                        subtitle="Manage people you've blocked"
                        onPress={openBlockList}
                    />
                </VStack>

                {/* Safety */}
                <VStack
                    gap="none"
                    className="mt-8"
                >
                    <Text className="mb-2 px-1 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Safety
                    </Text>

                    <MenuItem
                        icon="heart-outline"
                        title="Crisis Support"
                        subtitle="Get help and support when you need it"
                        onPress={openCrisisHotline}
                    />
                </VStack>

                {/* App version */}
                <Text className="mt-10 text-center text-[12px] text-muted-foreground/60">
                    Your privacy and safety matter
                </Text>
            </VStack>
        </AppScreen>
    );
}