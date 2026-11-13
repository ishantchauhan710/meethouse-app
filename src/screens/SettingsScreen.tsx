import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Linking, Switch, View } from "react-native";

import AppScreen from "../components/ui/AppScreen";
import Pressable from "../components/ui/Pressable";
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { useTheme } from "../providers/ThemeProvider";
import { authRepository } from "../repository";
import {
    getAnalyticsConsent,
    setAnalyticsConsent,
} from "../services/analyticsConsent";
import { router } from "../util/router";

type SettingItemProps = {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle: string;
    onPress: () => void;
    danger?: boolean;
};

type SettingConfig = Omit<SettingItemProps, "onPress"> & {
    action: () => void;
};

const SETTINGS_LINKS = {
    privacyPolicy: "https://www.meethouse.in/privacy-policy",
    termsOfService: "https://www.meethouse.in/terms-of-use",
    communityGuidelines: "https://www.meethouse.in/community-guidelines",
    safetyGuidelines: "https://www.meethouse.in/safety-guidelines",
    crisisHotline: "https://www.meethouse.in/crisis-hotline",
    deleteAccount: "https://www.meethouse.in/data-deletion",
} as const;

const SETTINGS_SECTIONS: {
    title: string;
    items: SettingConfig[];
}[] = [
        {
            title: "Safety & Privacy",
            items: [
                {
                    icon: "ban-outline",
                    title: "Blocked Users",
                    subtitle: "Manage people you have blocked.",
                    action: () => router.push("/blocked"),
                },
                {
                    icon: "call-outline",
                    title: "Crisis Hotline",
                    subtitle: "Call the national crisis hotline.",
                    action: () => Linking.openURL(SETTINGS_LINKS.crisisHotline),
                },
            ],
        },
        {
            title: "Policies & Information",
            items: [
                {
                    icon: "shield-checkmark-outline",
                    title: "Privacy Policy",
                    subtitle: "Learn how your personal data is handled.",
                    action: () => Linking.openURL(SETTINGS_LINKS.privacyPolicy),
                },
                {
                    icon: "document-text-outline",
                    title: "Terms of Service",
                    subtitle: "Review the rules for using MeetHouse.",
                    action: () => Linking.openURL(SETTINGS_LINKS.termsOfService),
                },
            ],
        },
        {
            title: "Community Guidelines",
            items: [
                {
                    icon: "information-circle-outline",
                    title: "Community Guidelines",
                    subtitle: "Learn about our community standards.",
                    action: () => Linking.openURL(SETTINGS_LINKS.communityGuidelines),
                },
                {
                    icon: "alert-circle-outline",
                    title: "Safety Guidelines",
                    subtitle: "Learn about our safety measures.",
                    action: () => Linking.openURL(SETTINGS_LINKS.safetyGuidelines),
                },
            ]
        },
        {
            title: "Account Management",
            items: [
                {
                    icon: "trash-outline",
                    title: "Delete Account",
                    subtitle: "Permanently delete your account and data.",
                    action: () => router.push(SETTINGS_LINKS.deleteAccount),
                    danger: true,
                },
                // Uncomment to enable logout.
                // {
                //     icon: "log-out-outline",
                //     title: "Log Out",
                //     subtitle: "Sign out of your account on this device.",
                //     action: handleLogout,
                // },
            ],
        },
    ];

function SettingItem({
    icon,
    title,
    subtitle,
    onPress,
    danger = false,
}: SettingItemProps) {
    return (
        <Pressable
            onPress={onPress}
            className="flex-row items-center py-3.5"
        >
            <View
                className={`h-11 w-11 items-center justify-center rounded-full ${danger ? "bg-red-500/10" : "bg-muted"
                    }`}
            >
                <Ionicons
                    name={icon}
                    size={21}
                    color={danger ? "#EF4444" : undefined}
                />
            </View>

            <View className="ml-4 flex-1">
                <Text
                    className={`text-base font-semibold ${danger ? "text-red-500" : "text-foreground"
                        }`}
                >
                    {title}
                </Text>

                <Text className="mt-0.5 text-sm text-muted-foreground">
                    {subtitle}
                </Text>
            </View>

            <Ionicons
                name="chevron-forward"
                size={19}
                color="#9CA3AF"
            />
        </Pressable>
    );
}

function SettingDivider() {
    return <View className="ml-[60px] h-px bg-border/50" />;
}

function SettingsSection({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <VStack gap="none" className="mt-6">
            <Text className="mb-1 px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {title}
            </Text>

            <VStack gap="none">{children}</VStack>
        </VStack>
    );
}

export default function SettingsScreen() {
    const theme = useTheme();

    // Analytics + crash-report consent, off until the user opts in.
    const [analyticsConsent, setAnalyticsConsentState] = useState(false);

    useEffect(() => {
        void getAnalyticsConsent().then(setAnalyticsConsentState);
    }, []);

    async function handleLogout() {
        try {
            await authRepository.logout();
        } catch (error) {
            console.error("Logout error:", error);
        }
    }

    return (
        <AppScreen
            showHeader
            showBackButton
            headerTitle="Settings"
            scrollable
            padding
        >
            <VStack gap="none" className="pb-12">
                {SETTINGS_SECTIONS.map((section) => (
                    <SettingsSection
                        key={section.title}
                        title={section.title}
                    >
                        {section.items.map((item, index) => (
                            <View key={item.title}>
                                {index > 0 && <SettingDivider />}

                                <SettingItem
                                    icon={item.icon}
                                    title={item.title}
                                    subtitle={item.subtitle}
                                    onPress={item.action}
                                    danger={item.danger}
                                />
                            </View>
                        ))}
                    </SettingsSection>
                ))}

                <SettingsSection title="Data & Analytics">
                    <View className="flex-row items-center py-3.5">
                        <View className="h-11 w-11 items-center justify-center rounded-full bg-muted">
                            <Ionicons
                                name="analytics-outline"
                                size={21}
                            />
                        </View>

                        <View className="ml-4 flex-1">
                            <Text className="text-base font-semibold text-foreground">
                                Share anonymous usage data
                            </Text>

                            <Text className="mt-0.5 text-sm text-muted-foreground">
                                Help improve MeetHouse by sharing
                                anonymous analytics and crash reports.
                            </Text>
                        </View>

                        <Switch
                            value={analyticsConsent}
                            onValueChange={async (value) => {
                                setAnalyticsConsentState(value);
                                await setAnalyticsConsent(value);
                            }}
                            trackColor={{
                                false: "#D4D4D8",
                                true: theme.primary,
                            }}
                            thumbColor="#FFFFFF"
                        />
                    </View>
                </SettingsSection>

                <Text className="mt-8 text-center text-xs text-muted-foreground">
                    MeetHouse · Your privacy and safety matter.
                </Text>
            </VStack>
        </AppScreen>
    );
}
