import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Image, View } from "react-native";

import { pickImage } from "@/src/services/media";

import Pressable from "../ui/Pressable";
import { VStack } from "../ui/Stack";
import Text from "../ui/Text";
import OnboardingFooter from "./OnboardingFooter";

interface Step4Props {
  photo: string | undefined;
  setPhoto: (photo: string | undefined) => void;
  onSuccess: () => void;
}

export default function Step4({
  photo,
  setPhoto,
  onSuccess,
}: Step4Props) {
  async function handleSelectPhoto() {
    const uri = await pickImage();

    if (uri) {
      setPhoto(uri);
    }
  }

  return (
    <VStack className="flex-1">
      {/* Header */}
      <VStack
        gap="xs"
        align="center"
        className="pt-6"
      >
        <Text className="text-2xl font-bold text-foreground">
          {photo ? "Your profile photo" : "Add a profile photo"}
        </Text>

        <Text className="max-w-sm px-6 text-center text-sm leading-5 text-muted-foreground">
          {photo
            ? "Make sure you’re happy with how you look."
            : "Add a clear photo so people can easily recognize you."}
        </Text>
      </VStack>

      {/* Profile section */}
      <VStack
        gap="lg"
        align="center"
        className="flex-1 justify-center"
      >
        <Pressable
          onPress={handleSelectPhoto}
          className="relative"
        >
          {/* Outer ring */}
          <View className="h-44 w-44 items-center justify-center rounded-full bg-primary/10 p-1">
            {/* Image wrapper */}
            <View className="h-full w-full overflow-hidden rounded-full bg-muted">
              <Image
                source={
                  photo
                    ? { uri: photo }
                    : require("@/assets/images/avatar-placeholder.png")
                }
                resizeMode="cover"
                style={{
                  width: "100%",
                  height: "100%",
                }}
              />

              {/* Subtle border */}
              <View className="absolute inset-0 rounded-full border border-white/20" />
            </View>
          </View>

          {/* Camera / edit button */}
          <View className="absolute -bottom-1 -right-1 h-14 w-14 items-center justify-center rounded-full border-[4px] border-background bg-primary">
            <MaterialCommunityIcons
              name={photo ? "pencil" : "camera"}
              size={25}
              color="#FFFFFF"
            />
          </View>
        </Pressable>

        {/* Text */}
        <VStack
          gap="xs"
          align="center"
          className="px-8"
        >
          <Text className="text-lg font-semibold text-foreground">
            {photo ? "Looking good ✨" : "Show people who you are"}
          </Text>

          <Text className="max-w-sm text-center text-sm leading-5 text-muted-foreground">
            {photo
              ? "You can change your profile photo anytime."
              : "Choose a clear photo where your face is easy to see."}
          </Text>
        </VStack>

        {/* Gallery button */}
        {!photo && (
          <Pressable
            onPress={handleSelectPhoto}
            className="rounded-full bg-primary/10 px-5 py-3"
          >
            <View className="flex-row items-center gap-2">
              <MaterialCommunityIcons
                name="image-multiple-outline"
                size={19}
                color="#000000"
              />

              <Text className="text-sm font-semibold text-primary">
                Choose from gallery
              </Text>
            </View>
          </Pressable>
        )}

        {/* Change photo */}
        {photo && (
          <Pressable
            onPress={handleSelectPhoto}
            className="rounded-full px-5 py-2.5"
          >
            <Text className="text-sm font-semibold text-primary">
              Change photo
            </Text>
          </Pressable>
        )}
      </VStack>

      {/* Footer */}
      <VStack gap="sm">
        <OnboardingFooter
          onPress={onSuccess}
          disabled={!photo}
          buttonText="Create Account"
        />

        <Text className="px-6 text-center text-xs leading-5 text-muted-foreground">
          Your profile photo helps people feel more comfortable connecting
          with you.
        </Text>
      </VStack>
    </VStack>
  );
}