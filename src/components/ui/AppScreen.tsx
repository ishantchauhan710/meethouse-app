import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  ScrollView,
  View,
} from "react-native";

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
      contentContainerStyle={{ flexGrow: 1 }}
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
      style={{ backgroundColor: theme.background }}
    >
      {/* App Bar */}
      <View className="h-14 flex-row items-center px-4">
        {showHeader && showBackButton && (
          <Pressable
            onPress={handleBackPress}
            className="h-10 w-10 items-center justify-center rounded-full"
          >
            <Ionicons
              name="chevron-back"
              size={22}
              color={theme.text}
            />
          </Pressable>
        )}
      </View>

      {content}

      {/* Loading Overlay */}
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
