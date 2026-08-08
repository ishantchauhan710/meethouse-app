import { Image, Text, View } from "react-native";
import AppScreen from "../components/ui/AppScreen";
import Button from "../components/ui/Button";
import Pressable from "../components/ui/Pressable";
import { authRepository } from "../repository";

export default function AuthScreen() {
  async function handleLogin() {
    await authRepository.login();
  }

  return (
    <AppScreen>
      <View className="flex-1">
        {/* Background */}
        <Image
          source={require("@/assets/images/app/auth.png")}
          className="absolute inset-0 h-full w-full"
          resizeMode="cover"
        />

        {/* Dark overlay */}
        <View className="absolute inset-0 bg-black/55" />

        {/* Main content */}
        <View className="flex-1 items-center justify-center px-8 pb-28">
          {/* Logo */}
          <Image
            source={require("@/assets/images/icon_bgless.png")}
            className="mb-5 h-24 w-24"
            resizeMode="contain"
          />

          {/* App name */}
          <Text className="text-center text-[44px] font-bold tracking-tight text-white">
            MeetHouse
          </Text>

          {/* Tagline */}
          <Text className="mt-5 max-w-[320px] text-center text-[17px] leading-7 text-white/90">
            Meet real people nearby based on shared interests and activities.
          </Text>
        </View>

        {/* Bottom actions */}
        <View className="absolute bottom-7 left-6 right-6">
          {/* Get Started */}
          <Button
            onPress={() => { }}
            variant="primary"
            className="h-16 w-full rounded-full"
          >
            Get Started
          </Button>

          {/* Login */}
          <Button
            onPress={handleLogin}
            variant="custom"
            className="mt-4 h-16 w-full rounded-full border border-white/40 bg-black/20"
            textClassName="text-white"
          >
            Login
          </Button>
          {/* Terms */}
          <View className="mt-5 flex-row flex-wrap items-center justify-center px-8">
            <Text className="text-center text-xs leading-5 text-white/60">
              By continuing, you agree to our{" "}
            </Text>

            <Pressable onPress={() => { }}>
              <Text className="text-xs leading-5 text-white/80">
                Terms of Service
              </Text>
            </Pressable>

            <Text className="text-xs leading-5 text-white/60">
              {" "}and{" "}
            </Text>

            <Pressable onPress={() => { }}>
              <Text className="text-xs leading-5 text-white/80">
                Privacy Policy
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </AppScreen>
  );
}