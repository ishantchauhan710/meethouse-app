import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  ScrollView,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/src/providers/ThemeProvider";
import Pressable from "./Pressable";

interface AppScreenProps {
  children: React.ReactNode;
  loading?: boolean;
  showBackButton?: boolean;
  padding?: boolean;
  scrollable?: boolean;
  showHeader?: boolean;
  goBackPress?: () => void;
}

export default function AppScreen({
  children,
  loading = false,
  showBackButton = false,
  padding = true,
  scrollable = false,
  showHeader = true,
  goBackPress,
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
            paddingBottom: 6,
          }}
        >
          {showBackButton && (
            <Pressable
              onPress={handleBackPress}
              className="h-10 w-10 items-center justify-center"
            >
              <Ionicons
                name="arrow-back"
                size={24}
                color={theme.foreground}
              />
            </Pressable>
          )}
        </View>
      )}

      {/* Content */}
      {content}

      {/* Loading */}
      {loading && (
        <View
          className="absolute inset-0 items-center justify-center"
          style={{
            backgroundColor: "rgba(0,0,0,0.25)",
          }}
        >
          <ActivityIndicator
            size="large"
            color={theme.primary}
          />
        </View>
      )}
    </View>
  );
}
