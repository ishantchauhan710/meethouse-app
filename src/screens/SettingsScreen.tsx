import { Ionicons } from "@expo/vector-icons";
import { Linking, View } from "react-native";
import AppScreen from "../components/ui/AppScreen";
import Pressable from "../components/ui/Pressable";
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { authRepository } from "../repository";
import { router } from "../util/router";

type SettingItemProps = {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle: string;
    onPress: () => void;
    danger?: boolean;
};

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
                className={`h-11 w-11 items-center justify-center rounded-full ${
                    danger ? "bg-red-500/10" : "bg-muted"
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
                    className={`text-base font-semibold ${
                        danger ? "text-red-500" : "text-foreground"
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

function SettingsSection({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <VStack gap="none" className="mt-6">
            <Text className="px-1 mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {title}
            </Text>

            <VStack gap="none">
                {children}
            </VStack>
        </VStack>
    );
}

function SettingDivider() {
    return <View className="ml-[60px] h-px bg-border/50" />;
}

export default function SettingsScreen() {
    function openBlockedUsers() {
        router.push("/blocked");
    }

    function openPrivacyPolicy() {
        Linking.openURL("https://www.meethouse.in/privacy-policy");
    }

    function openTerms() {
        Linking.openURL("https://www.meethouse.in/terms");
    }

    function openDeleteAccount() {
        router.push("https://www.meethouse.in/data-deletion");
    }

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
                {/* Safety & Privacy */}
                <SettingsSection title="Safety & Privacy">
                    <SettingItem
                        icon="ban-outline"
                        title="Blocked Users"
                        subtitle="Manage people you have blocked."
                        onPress={openBlockedUsers}
                    />
                </SettingsSection>

                {/* Policies & Information */}
                <SettingsSection title="Policies & Information">
                    <SettingItem
                        icon="shield-checkmark-outline"
                        title="Privacy Policy"
                        subtitle="Learn how your personal data is handled."
                        onPress={openPrivacyPolicy}
                    />

                    <SettingDivider />

                    <SettingItem
                        icon="document-text-outline"
                        title="Terms of Service"
                        subtitle="Review the rules for using MeetHouse."
                        onPress={openTerms}
                    />
                </SettingsSection>

                {/* Account Management */}
                <SettingsSection title="Account Management">
                    {/* <SettingItem
                        icon="log-out-outline"
                        title="Log Out"
                        subtitle="Sign out of your account on this device."
                        onPress={handleLogout}
                    />

                    <SettingDivider /> */}

                    <SettingItem
                        icon="trash-outline"
                        title="Delete Account"
                        subtitle="Permanently delete your account and data."
                        onPress={openDeleteAccount}
                        danger
                    />
                </SettingsSection>

                <Text className="mt-8 text-center text-xs text-muted-foreground">
                    MeetHouse · Your privacy and safety matter.
                </Text>
            </VStack>
        </AppScreen>
    );
}
