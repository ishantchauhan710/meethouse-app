import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { ActivityIndicator, View } from "react-native";

import { useTheme } from "@/src/providers/ThemeProvider";
import Pressable from "./Pressable";

interface AppScreenProps {
  children: React.ReactNode;
  loading?: boolean;
  showBackButton?: boolean;
}

export default function AppScreen({
  children,
  loading = false,
  showBackButton = false,
}: AppScreenProps) {
  const theme = useTheme();

  return (
    <View
      className="flex-1 bg-background"
    >
      {/* Header */}
      {showBackButton && (
        <View className="px-5 pt-12">
          <Pressable
            onPress={() => router.back()}
            className="h-11 w-11 items-center justify-center rounded-full"
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color={theme.foreground}
            />
          </Pressable>
        </View>
      )}

      {/* Screen content */}
      {children}

      {/* Loading overlay */}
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