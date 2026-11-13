import { toastConfig } from "@/src/components/ui/AppToast";
import { AuthProvider } from "@/src/providers/AuthProvider";
import { ThemeProvider, useTheme } from "@/src/providers/ThemeProvider";
import { initializeServices } from "@/src/services/init";
import { initializeRemoteConfig } from "@/src/services/remoteConfig";
import { applyStoredAnalyticsConsent } from "@/src/services/analyticsConsent";

import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";

import InAppAlert from "@/src/components/ui/InAppAlert";
import AppSplashScreen from "@/src/components/ui/SplashScreen";
import ImagePreviewProvider from "@/src/providers/ImageViewProvider";
import { useOnboardingStore } from "@/src/store/onboarding";
import { useFonts } from "expo-font";
import { Stack, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { Platform, StatusBar } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Purchases, { LOG_LEVEL } from 'react-native-purchases';
import {
  SafeAreaProvider,
  SafeAreaView,
} from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import "../global.css";

SplashScreen.preventAutoHideAsync();

function AppContent() {
  const theme = useTheme();
  const pathname = usePathname();

  useEffect(() => {
    void initializeRemoteConfig();

    // Revenue cat setup
    Purchases.setLogLevel(LOG_LEVEL.VERBOSE);

    const iosApiKey = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY!;
    const androidApiKey = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY!;

    if (Platform.OS === 'ios') {
      Purchases.configure({ apiKey: iosApiKey });
    } else if (Platform.OS === 'android') {
      Purchases.configure({ apiKey: androidApiKey });
    }
  }, []);



  const { hasSeenIntroVideo, setHasSeenIntroVideo } = useOnboardingStore();

  const statusBarStyle =
    ["/login", "/premium", "/home"].includes(pathname)
      ? "light-content"
      : theme.barStyle;

  if (!hasSeenIntroVideo) {
    return (
      <AppSplashScreen
        onFinish={() => setHasSeenIntroVideo(true)}
      />
    );
  }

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
            <ImagePreviewProvider>
              <InAppAlert />
              <Stack screenOptions={{ headerShown: false }} />

              <Toast
                config={toastConfig}
                position="bottom"
                bottomOffset={70}
              />

            </ImagePreviewProvider>
          </SafeAreaView>
        </SafeAreaProvider>
      </AuthProvider>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins: Poppins_400Regular,
    PoppinsMedium: Poppins_500Medium,
    PoppinsSemiBold: Poppins_600SemiBold,
    PoppinsBold: Poppins_700Bold,
  });

  useEffect(() => {
    initializeServices();
    // Apply the stored analytics consent choice (off by default).
    void applyStoredAnalyticsConsent();
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}