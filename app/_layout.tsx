import { AuthGate } from "@/src/components/auth/AuthGate";
import { AuthProvider } from "@/src/providers/AuthProvider";
import { ThemeProvider, useTheme } from "@/src/providers/ThemeProvider";
import { initializeServices } from "@/src/services/app";
import { Stack } from "expo-router";
import { useEffect } from "react";
import { StatusBar } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import "../global.css";

export default function RootLayout() {
  useEffect(() => {
    initializeServices();
  }, []);
  const theme = useTheme();
  return (
    <>
      <StatusBar
        backgroundColor={theme.background}
        barStyle={theme.barStyle}
      />
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ThemeProvider>
          <AuthProvider>
            <AuthGate>
              <SafeAreaProvider>
                <SafeAreaView
                  style={{ flex: 1 }}
                  className="bg-background"
                  edges={["top", "bottom"]}
                >
                  <Stack screenOptions={{ headerShown: false }} />
                </SafeAreaView>
              </SafeAreaProvider>
            </AuthGate>
          </AuthProvider>
        </ThemeProvider>
      </GestureHandlerRootView>
    </>
  );
}