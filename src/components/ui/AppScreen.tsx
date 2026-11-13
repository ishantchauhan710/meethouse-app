import { router } from "@/src/util/router";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    KeyboardAvoidingView,
    Platform,
    RefreshControl,
    ScrollView,
    View,
} from "react-native";
import LoaderKitView from "react-native-loader-kit";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/src/providers/ThemeProvider";
import Pressable from "./Pressable";
import Text from "./Text";

interface AppScreenProps {
    children: React.ReactNode;
    loading?: boolean;
    showBackButton?: boolean;
    padding?: boolean;
    scrollable?: boolean;
    showHeader?: boolean;
    goBackPress?: () => void;
    backdropBackgroundColor?: string;

    // Swipe to Refresh
    shouldSwipeRefresh?: boolean;
    onSwipeRefresh?: () => void;
    refreshing?: boolean;

    // Header
    headerTitle?: string;
    headerRight?: React.ReactNode;
    headerLeft?: React.ReactNode;
}

export default function AppScreen({
    children,
    loading = false,
    showBackButton = false,
    padding = true,
    scrollable = false,
    showHeader = true,
    backdropBackgroundColor = "rgba(0, 0, 0, 0.25)",
    shouldSwipeRefresh = false,
    onSwipeRefresh,
    refreshing = false,
    goBackPress,
    headerTitle,
    headerRight,
    headerLeft,
}: AppScreenProps) {
    const theme = useTheme();
    const insets = useSafeAreaInsets();

    const horizontalPadding = padding ? "px-6" : "";

    function handleBackPress() {
        if (goBackPress) {
            goBackPress();
        } else {
            router.back();
        }
    }

    const content = scrollable ? (
        <ScrollView
            className={`flex-1 ${horizontalPadding}`}
            contentContainerStyle={{
                flexGrow: 1,
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            refreshControl={
                shouldSwipeRefresh ? (
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onSwipeRefresh}
                        tintColor={theme.primary} // iOS loader color
                        colors={[theme.primary]} // Android loader color(s)
                    />
                ) : undefined
            }
        >
            {children}
        </ScrollView>
    ) : (
        <View className={`flex-1 ${horizontalPadding}`}>
            {children}
        </View>
    );

    // iOS does not resize the window for the keyboard, so without this the
    // keyboard overlaps the content (e.g. the onboarding Continue button).
    // Android uses adjustResize (see softwareKeyboardLayoutMode in
    // app.json), where a KeyboardAvoidingView would double-shrink the
    // layout, so it stays iOS-only.
    const contentWithKeyboard =
        Platform.OS === "ios" ? (
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior="padding"
            >
                {content}
            </KeyboardAvoidingView>
        ) : (
            content
        );

    return (
        <View
            className="flex-1"
            style={{
                backgroundColor: theme.background,
            }}
        >
            {/* Header */}
            {showHeader && (
                <View
                    className="px-6"
                    style={{
                        paddingTop: insets.top + 10,
                        paddingBottom: 8,
                    }}
                >
                    <View className="flex-row items-center justify-between">
                        {/* Left */}
                        <View className="min-w-10 items-start">
                            {headerLeft ??
                                (showBackButton ? (
                                    <Pressable
                                        onPress={handleBackPress}
                                        className="h-10 w-10 items-center justify-center rounded-full"
                                    >
                                        <Ionicons
                                            name="arrow-back"
                                            size={24}
                                            className="text-foreground"
                                        />
                                    </Pressable>
                                ) : null)}
                        </View>

                        {/* Title */}
                        <View className="flex-1 items-center">
                            {headerTitle && (
                                <Text className="text-[17px] font-bold text-foreground">
                                    {headerTitle}
                                </Text>
                            )}
                        </View>

                        {/* Right */}
                        <View className="min-w-10 items-end">
                            {headerRight}
                        </View>
                    </View>
                </View>
            )}

            {/* Content */}
            {contentWithKeyboard}

            {/* Loading */}
            {loading && (
                <View
                    className="absolute inset-0 items-center justify-center"
                    style={{
                        backgroundColor: backdropBackgroundColor
                    }}
                >
                    <LoaderKitView
                        style={{ width: 40, height: 40 }}
                        name={'BallPulse'}
                        animationSpeedMultiplier={0.7}
                        color={theme.primary}
                    />
                </View>
            )}
        </View>
    );
}