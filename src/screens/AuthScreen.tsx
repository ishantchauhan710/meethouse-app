import { router } from "expo-router";
import { Image, View } from "react-native";

import TermsAndPrivacy from "../components/auth/TermsAndPrivacy";
import Button from "../components/ui/Button";
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { authRepository } from "../repository";

export default function AuthScreen() {
  async function handleLoginWithGoogle() {
    await authRepository.loginWithGoogle();
  }

  return (
    <View className="flex-1">
      {/* Background */}
      {/* <Image
        source={require("@/assets/images/app/IMG_0289.PNG")}
        className="absolute inset-0 h-full w-full"
        resizeMode="cover"
      /> */}

      {/* Dark overlay */}
      <View className="absolute inset-0 bg-black" />

      {/* Main content */}
      <VStack
        align="center"
        justify="center"
        full
        gap="md"
        className="px-8 pb-28 mt-28"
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
          gap="none"
          className="items-center -mt-4"
        >
          <Text className="text-center text-4xl font-bold tracking-tight text-white">
            MeetHouse
          </Text>

          <Text className="max-w-[320px] text-center text-base leading-7 text-white/90">
            Say Hi! You never know who you’ll meet.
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
        <TermsAndPrivacy dark onPrivacyPress={() => {
          router.push("https://meethouse.in/privacy-policy")
        }}
        onTermsPress={
          () => {
          router.push("https://meethouse.in/terms-and-conditions")
          }
        }
        />
      </VStack>
    </View>
  );
}