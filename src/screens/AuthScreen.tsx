import { router } from "expo-router";
import { Image, View } from "react-native";

import TermsAndPrivacy from "../components/auth/TermsAndPrivacy";
import AppScreen from "../components/ui/AppScreen";
import Button from "../components/ui/Button";
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { authRepository } from "../repository";

export default function AuthScreen() {
  async function handleLoginWithGoogle() {
    await authRepository.loginWithGoogle();
  }

  return (
    <AppScreen padding={false} showHeader={false}>
      {/* Background */}
      <Image
        source={require("@/assets/images/app/auth.png")}
        className="absolute inset-0 h-full w-full"
        resizeMode="cover"
      />

      {/* Dark overlay */}
      <View className="absolute inset-0 bg-black/55" />

      {/* Main content */}
      <VStack
        align="center"
        justify="center"
        full
        gap="md"
        className="px-8 pb-28"
      >
        {/* Logo */}
        <Image
          source={require("@/assets/images/icon_bgless.png")}
          className="h-24 w-24"
          resizeMode="contain"
        />

        {/* App name + tagline */}
        <VStack
          align="center"
          gap="sm"
          className="items-center"
        >
          <Text className="text-center text-[44px] font-bold tracking-tight text-white">
            MeetHouse
          </Text>

          <Text className="max-w-[320px] text-center text-[17px] leading-7 text-white/90">
            Meet real people nearby based on shared interests and activities.
          </Text>
        </VStack>
      </VStack>

      {/* Bottom actions */}
      <VStack
        gap="md"
        className="absolute bottom-7 left-6 right-6"
      >
        {/* Google */}
        <Button
          onPress={handleLoginWithGoogle}
          variant="primary"
          className="h-16 w-full rounded-full"
          startIcon="logo-google"
        >
          Continue with Google
        </Button>

        {/* Phone */}
        <Button
          onPress={() => router.push("/login-phone")}
          variant="custom"
          className="h-16 w-full rounded-full border border-white/40 bg-black/20"
          textClassName="text-white"
          startIcon="call"
          iconColor="#ffffff"
        >
          Continue with Phone
        </Button>

        {/* Terms */}
        <TermsAndPrivacy dark />
      </VStack>
    </AppScreen>
  );
}