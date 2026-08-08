import { toastConfig } from "@/src/components/ui/AppToast";
import { AuthProvider } from "@/src/providers/AuthProvider";
import { ThemeProvider, useTheme } from "@/src/providers/ThemeProvider";
import { initializeServices } from "@/src/services/init";
import { initializeRemoteConfig } from "@/src/services/remoteConfig";
import { Stack, usePathname } from "expo-router";
import { useEffect } from "react";
import { StatusBar } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  SafeAreaProvider,
  SafeAreaView,
} from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import "../global.css";

function AppContent() {
  const theme = useTheme();
  const pathname = usePathname();

  useEffect(() => {
    void initializeRemoteConfig();
  }, []);

  const statusBarStyle =
    pathname === "/login" ? "light-content" : theme.barStyle;

  return (
    <>
      <StatusBar
        barStyle={statusBarStyle}
        backgroundColor="transparent"
        translucent
      />

      <AuthProvider>
        <SafeAreaProvider>
          <SafeAreaView
            style={{ flex: 1 }}
            className="bg-background"
            edges={["bottom"]}
          >
            <Stack screenOptions={{ headerShown: false }} />
            <Toast config={toastConfig} position="bottom" />
          </SafeAreaView>
        </SafeAreaProvider>
      </AuthProvider>
    </>
  );
}

export default function RootLayout() {
  useEffect(() => {
    initializeServices();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}