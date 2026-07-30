import { View } from "react-native";
import WelcomeCarouselCard from "../components/auth/WelcomeCarouselCard";
import { AppCarousel } from "../components/ui/AppCarousel";
import AppScreen from "../components/ui/AppScreen";
import Pressable from "../components/ui/Pressable";
import SignInWithGoogle from "../components/ui/SignInWithGoogle";
import Text from "../components/ui/Text";
import { WELCOME_CAROUSEL_DATA } from "../constants/data";
import { login } from "../repository/auth";

export default function AuthScreen() {
  async function handleLogin() {
    try {
      const credential = await login();

      console.log("Logged in!");
      console.log(credential);
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <AppScreen
      scrollable={false}
    >
      <View className="flex-1">
        <View className="flex-1 justify-center">
          <AppCarousel
            height={420}
            data={WELCOME_CAROUSEL_DATA}
            renderItem={(item) => (
              <WelcomeCarouselCard
                title={item.title}
                subtitle={item.subtitle}
              />
            )}
          />
        </View>

        <View className="px-6 pb-10 pt-4">
          <SignInWithGoogle
            onPress={() => {
              handleLogin();
            }}
          />

          <Text className="mt-6 text-center text-xs leading-5 text-muted-foreground">
            By continuing, you agree to our
          </Text>

          <Pressable>
            <Text className="mt-1 text-center text-xs font-semibold text-primary">
              Terms & Privacy Policy
            </Text>
          </Pressable>
        </View>
      </View>
    </AppScreen>
  )

}