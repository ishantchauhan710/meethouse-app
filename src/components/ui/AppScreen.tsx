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

  const contentClassName = `flex-1 ${padding ? "px-4" : ""
    }`;

  function handleBackPress() {
    if (goBackPress) {
      goBackPress();
    } else {
      router.back();
    }
  }

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: theme.background }}
    >
      <View className={`flex-1 ${padding ? "px-4 py-4" : ""}`}>
        {/* Header */}
        {showHeader && (<View className="min-h-11">
          {showBackButton && (
            <Pressable
              onPress={handleBackPress}
              className="mt-8 h-11 w-11 items-center justify-center rounded-full"
            >
              <Ionicons
                name="arrow-back"
                size={24}
                color={theme.foreground}
              />
            </Pressable>
          )}
        </View>)}

        {scrollable ? (
          <ScrollView
            className={contentClassName}
            contentContainerStyle={{
              flexGrow: 1,
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        ) : (
          <View className={contentClassName}>
            {children}
          </View>
        )}
      </View>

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