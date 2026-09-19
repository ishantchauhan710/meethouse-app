import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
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
    backdropBackgroundColor?: string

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
        >
            {children}
        </ScrollView>
    ) : (
        <View className={`flex-1 ${horizontalPadding}`}>
            {children}
        </View>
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
            {content}

            {/* Loading */}
            {loading && (
                <View
                    className="absolute inset-0 items-center justify-center"
                    style={{
                        backgroundColor: backdropBackgroundColor
                    }}
                >
                    <LoaderKitView
                        style={{ width: 50, height: 50 }}
                        name={'BallSpinFadeLoader'}
                        animationSpeedMultiplier={1.0} // speed up/slow down animation, default: 1.0, larger is faster
                        color={theme.primary} // Optional: color can be: 'red', 'green',... or '#ddd', '#ffffff',...
                    />
                </View>
            )}
        </View>
    );
}