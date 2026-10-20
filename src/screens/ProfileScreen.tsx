import { router } from "@/src/util/router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRef } from "react";
import { Linking, Text as NativeText, View } from "react-native";
import PanicModeBottomSheet from "../components/sheets/PanicModeBottomSheet";
import { AppBottomSheetRef } from "../components/ui/AppBottomSheet";
import AppScreen from "../components/ui/AppScreen";
import IconButton from "../components/ui/IconButton";
import Pressable from "../components/ui/Pressable";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { useTheme } from "../providers/ThemeProvider";
import { authRepository } from "../repository";
import { useUserStore } from "../store/user";
import { calculateProfileCompletionPercent } from "../util/user";

type MenuItemProps = {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    onPress: () => void;
    danger?: boolean;
    trailing?: React.ReactNode;
};

type SettingItem = Omit<MenuItemProps, "onPress"> & {
    onPress: () => void;
};

type SettingsSection = {
    title: string;
    items: SettingItem[];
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
            className="flex-row items-center py-3"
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
                    className={`text-base font-semibold ${danger
                        ? "text-red-500"
                        : "text-foreground"
                        }`}
                >
                    {title}
                </Text>

                {subtitle && (
                    <Text className="mt-0.5 text-sm text-muted-foreground">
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

const COLORS = {
    primary: "#E94B87",
    primaryLight: "#FF8EAE",
    champagne: "#F4D6A0",
    danger: "#EF4444",
    verified: "#3B82F6",
};


export default function ProfileScreen() {
    const { user } = useUserStore();
    const theme = useTheme();

    const name = user?.displayName || "Your Profile";
    const age = user?.age ? `, ${user.age}` : "";

    function openEditProfile() {
        router.push("/edit-profile");
    }

    function openViewProfile() {
        router.push(`/profile/${user?.id}`);
    }

    function openRateProfile() {
        router.push(
            `/rate-profile/${user?.id}?displayName=${user?.displayName}`
        );
    }

    function openPremium() {
        router.push("/premium");
    }

    function openBlockList() {
        router.push("/blocked");
    }

    function openPrivacyControls() {
        router.push("/privacy-controls");
    }

    function openFilters() {
        router.push("/discovery-controls");
    }

    function openCrisisHotline() {
        router.push("https://www.meethouse.in/crisis-hotline");
    }

    function openDeleteAccount() {
        router.push("https://www.meethouse.in/data-deletion");
    }

    function openSettings() {
        router.push("/settings");
    }

    async function handleLogout() {
        try {
            await authRepository.logout();
        } catch (error) {
            console.error("Logout error:", error);
        }
    }

    const panicModeRef = useRef<AppBottomSheetRef>(null);

    const settings: SettingsSection[] = [
        {
            title: "Profile",
            items: [
                {
                    icon: "person-outline",
                    title: "Edit Profile",
                    subtitle: "Update your photos, bio and personal details.",
                    onPress: openEditProfile,
                },
                // Personality Score
                {
                    icon: "person-outline",
                    title: "Personality Score",
                    subtitle: "What others think about you.",
                    onPress: openRateProfile,
                },
            ],
        },

        {
            title: "Discovery & Privacy",
            items: [
                {
                    icon: "filter-outline",
                    title: "Discovery Preferences",
                    subtitle: "Choose who you want to discover.",
                    onPress: openFilters,
                },
                {
                    icon: "lock-closed-outline",
                    title: "Privacy Controls",
                    subtitle: "Manage your visibility and privacy.",
                    onPress: openPrivacyControls,
                },
                {
                    icon: "settings-outline",
                    title: "Settings",
                    subtitle: "Blocked users, account deletion and more.",
                    onPress: openSettings,
                },
                // {
                //     icon: "ban-outline",
                //     title: "Blocked People",
                //     subtitle: "View and manage people you've blocked.",
                //     onPress: openBlockList,
                // },
            ],
        },

        {
            title: "Safety & Support",
            items: [
                {
                    icon: "alert-circle-outline",
                    title: "Panic Mode",
                    subtitle: "Quickly find emergency help and safe places.",
                    onPress: () => {
                        panicModeRef.current?.present();
                    },
                },
                {
                    icon: "heart-outline",
                    title: "Crisis Support",
                    subtitle: "Find help and support when you need it.",
                    onPress: openCrisisHotline,
                },
                {
                    icon: "mail-outline",
                    title: "Contact Support",
                    subtitle: "Get help from the MeetHouse team.",
                    onPress: () => {
                        Linking.openURL(
                            "mailto:support@meethouse.in"
                        );
                    },
                },
            ],
        },

        {
            title: "Feedback",
            items: [
                {
                    icon: "star-outline",
                    title: "Rate MeetHouse",
                    subtitle: "Enjoying MeetHouse? Leave us a rating.",

                    onPress: async () => {
                        try {
                            await Linking.openURL(
                                "https://play.google.com/store/apps/details?id=com.meethouse.android&showAllReviews=true"
                            );
                        } catch (error) {
                            console.error("Store review error:", error);
                        }
                    },
                },
            ],
        },

        {
            title: "Account",
            items: [
                {
                    icon: "log-out-outline",
                    title: "Log Out",
                    subtitle: "Sign out of your account.",
                    onPress: handleLogout,
                    danger: true,
                    trailing: (
                        <MaterialCommunityIcons
                            name="logout-variant"
                            size={21}
                            color="#ef4444"
                        />
                    ),
                },
                // {
                //     icon: "trash-outline",
                //     title: "Delete Account",
                //     subtitle: "Permanently delete your MeetHouse account.",
                //     onPress: () => {
                //         openDeleteAccount();
                //     },
                //     danger: true,
                // },
            ],
        },
    ];

    const profileCompletionPercent = calculateProfileCompletionPercent(user!);


    return (
        <AppScreen
            showHeader
            scrollable
            padding
            showBackButton
            headerRight={<View>
                <IconButton
                    onPress={openSettings}
                    icon="settings-outline"
                />
            </View>}
        >
            <VStack
                gap="none"
                className="pb-12"
            >
                {/* Profile Hero */}
                <VStack
                    align="center"
                    gap="md"
                    className="pt-2"
                >
                    <View className="relative">
                        <Pressable className="overflow-hidden rounded-full border border-border" onPress={openViewProfile}>
                            <View>
                                <Image
                                    source={
                                        user?.profilePictureUrl
                                            ? { uri: user.profilePictureUrl }
                                            : require("@/assets/images/avatar-placeholder.png")
                                    }
                                    style={{
                                        width: 100,
                                        height: 100,
                                    }}
                                    contentFit="cover"
                                />
                            </View>
                        </Pressable>

                    </View>

                    <HStack
                        align="center"
                        gap="xs"
                        className="mt-1"
                    >
                        <Text className="text-3xl font-bold text-foreground">
                            {name}
                            {age}
                        </Text>

                        {user?.accountVerified && (
                            <View className="h-[22px] w-[22px] items-center justify-center rounded-full bg-blue-500">
                                <Ionicons
                                    name="checkmark"
                                    size={14}
                                    color="white"
                                />
                            </View>
                        )}
                    </HStack>
                </VStack>

                {/* Premium */}
                {!(user?.hasPremium) && (
                    <Pressable
                        onPress={openPremium}
                        className="my-7 overflow-hidden rounded-sm border border-[#F4D6A0]/20 bg-zinc-900 px-4 py-4"
                    >
                        {/* Decorative glow */}
                        {/* <View className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#F4D6A0]/10" /> */}

                        <HStack align="center" gap="md">
                            {/* Crown */}
                            <View className="h-12 w-12 items-center justify-center rounded-2xl bg-[#E94B87]/10">
                                {/* <MaterialCommunityIcons
                                name="crown"
                                size={24}
                                color="#F4D6A0"
                            /> */}
                                <Text className="text-xl font-bold">👑</Text>
                            </View>

                            {/* Content */}
                            <View className="flex-1">
                                <View className="flex-row items-center gap-2">
                                    <NativeText className="text-[16px] font-bold text-[#FFF9FC]">
                                        Premium
                                    </NativeText>

                                    <View className="rounded-full bg-[#F4D6A0]/15 px-2 py-0.5">
                                        <NativeText className="text-[8px] font-bold tracking-wider text-[#DDDDDD]">
                                            UPGRADE
                                        </NativeText>
                                    </View>
                                </View>

                                <NativeText className="mt-1 text-[12px] leading-4 text-[#AFA4B3]">
                                    More visibility. More connections.
                                </NativeText>
                            </View>

                            {/* Arrow */}
                            <View className="h-9 w-9 items-center justify-center rounded-full bg-[#211A29]">
                                <Ionicons
                                    name="arrow-forward"
                                    size={17}
                                    color="#F4D6A0"
                                />
                            </View>
                        </HStack>
                    </Pressable>
                )}

                {profileCompletionPercent < 100 && <VStack gap="sm" className="my-4">
                    <HStack className="items-center justify-between">
                        <Text className="text-sm font-medium">
                            Profile completion
                        </Text>

                        <Text className="text-sm font-semibold text-primary">
                            {profileCompletionPercent}%
                        </Text>
                    </HStack>

                    <View className="h-2 overflow-hidden rounded-full bg-muted">
                        <View
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${profileCompletionPercent}%` }}
                        />
                    </View>

                    <Text className="text-xs text-muted-foreground">
                        {profileCompletionPercent === 100
                            ? "Great! Your profile is complete."
                            : "Complete your details to make your profile more engaging."}
                    </Text>
                </VStack>}

                {/* Settings */}
                {settings.map((section) => (
                    <VStack
                        key={section.title}
                        gap="none"
                        className="mt-2"
                    >
                        <Text className="px-1 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
                            {section.title}
                        </Text>

                        {section.items.map((item, index) => (
                            <View key={item.title}>
                                <MenuItem {...item} />

                                {index < section.items.length - 1 && (
                                    <View className="ml-[60px] h-px bg-border/50" />
                                )}
                            </View>
                        ))}
                    </VStack>
                ))}

                {/* Footer */}
                <Text className="mt-5 text-center text-sm text-muted-foreground/60">
                    Your privacy and safety matter
                </Text>
            </VStack>

            <PanicModeBottomSheet
                sheetRef={panicModeRef}
            />

        </AppScreen>
    );
}