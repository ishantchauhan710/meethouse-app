import { toastConfig } from "@/src/components/ui/AppToast";
import Text from "@/src/components/ui/Text";
import { AuthProvider } from "@/src/providers/AuthProvider";
import { ThemeProvider, useTheme } from "@/src/providers/ThemeProvider";
import { initializeServices } from "@/src/services/init";
import { initializeRemoteConfig } from "@/src/services/remoteConfig";
import { Stack } from "expo-router";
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

  useEffect(() => {
    void initializeRemoteConfig();
  }, []);


  return (
    <>
      <StatusBar
        backgroundColor={theme.background}
        barStyle={theme.barStyle}
      />

      <AuthProvider>
        <SafeAreaProvider>
          <SafeAreaView
            style={{ flex: 1 }}
            className="bg-background"
            edges={["bottom"]}
          >
            <Text>dd</Text>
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