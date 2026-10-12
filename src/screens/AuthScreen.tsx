import { router } from "@/src/util/router";
import { useState } from "react";
import { Image, Linking, View } from "react-native";

import TermsAndPrivacy from "../components/auth/TermsAndPrivacy";
import PrivacyAtAGlanceSheet from "../components/sheets/PrivacyAtAGlanceSheet";
import Button from "../components/ui/Button";
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { authRepository } from "../repository";
import { useOnboardingStore } from "../store/onboarding";

export default function AuthScreen() {
  const [shouldShowPolicy, setShouldShowPolicy] = useState(false);

  const hasSeenTerms = useOnboardingStore(
    (state) => state.hasSeenTerms
  );

  const setHasSeenTerms = useOnboardingStore(
    (state) => state.setHasSeenTerms
  );

  async function handleLoginWithGoogle() {
    if (!hasSeenTerms) {
      setShouldShowPolicy(true);
      return;
    }

    // Continue with Google login here
    await authRepository.loginWithGoogle();

  }

  function handleContinue() {
    setHasSeenTerms(true);
    setShouldShowPolicy(false);
  }

  return (
    <View className="flex-1">
      {/* Background */}
      <Image
        source={require("@/assets/images/app/auth.jpeg")}
        className="absolute inset-0 h-full w-full"
        resizeMode="cover"
      />

      {/* Dark overlay */}
      <View className="absolute inset-0 bg-black/50" />

      {/* Privacy */}
      <PrivacyAtAGlanceSheet
        onContinue={handleContinue}
        onPrivacyPolicy={() => {
          Linking.openURL("https://meethouse.in/privacy-policy");
        }}
        onTerms={() => {
          Linking.openURL("https://meethouse.in/terms-of-use");
        }}
        alwaysOpen={shouldShowPolicy}
      />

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
            Meethouse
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
          onPress={() => {
            if (!hasSeenTerms) {
              setShouldShowPolicy(true);
              return;
            }

            router.push("/login-phone");
          }}
          variant="custom"
          className="h-16 w-full rounded-full border border-white/40 bg-black/20"
          textClassName="text-white"
          startIcon="call"
          iconColor="#ffffff"
        >
          Continue with Phone
        </Button>

        {/* Terms */}
        <TermsAndPrivacy
          dark
          onPrivacyPress={() => {
            Linking.openURL("https://meethouse.in/privacy-policy");
          }}
          onTermsPress={() => {
            Linking.openURL("https://meethouse.in/terms-of-use");
          }}
        />
      </VStack>
    </View>
  );
}