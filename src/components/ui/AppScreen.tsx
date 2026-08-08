import React from "react";
import { ActivityIndicator, View } from "react-native";

import { useTheme } from "@/src/providers/ThemeProvider";

interface AppScreenProps {
  children: React.ReactNode;
  loading?: boolean;
}

export default function AppScreen({
  children,
  loading = false,
}: AppScreenProps) {
  const theme = useTheme();

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: theme.background }}
    >
      {children}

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