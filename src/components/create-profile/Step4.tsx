import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Image } from "expo-image";

import { pickImage } from "@/src/services/media";

import Button from "../ui/Button";
import Pressable from "../ui/Pressable";
import SectionHeader from "../ui/SectionHeader";
import { VStack } from "../ui/Stack";


interface Step4Props {
    photo: string | undefined,
    setPhoto: (photo: string | undefined) => void
    onSuccess: () => void
}
export default function Step4({ photo, setPhoto, onSuccess }: Step4Props) {

  async function handleSelectPhoto() {
    const uri = await pickImage();

    if (uri) {
      setPhoto(uri);
    }
  }

  return (
    <VStack gap="xl">
      <VStack gap="xl" align="center">
        <SectionHeader
          align="center"
          title="Add a photo"
          description="This helps people recognize you and build trust"
        />

        <Pressable className="relative" onPress={handleSelectPhoto}>
          <Image
            source={
              photo
                ? { uri: photo }
                : require("@/assets/images/avatar-placeholder.png")
            }
            style={{
              width: 140,
              height: 140,
              borderRadius: 90,
            }}
            contentFit="cover"
          />

          <VStack
            align="center"
            justify="center"
            className="absolute bottom-1 right-1 h-14 w-14 rounded-full bg-primary"
          >
            <MaterialCommunityIcons
              name="camera"
              size={24}
              color="white"
            />
          </VStack>
        </Pressable>
      </VStack>

      <VStack gap="xs">
        <Button onPress={onSuccess}>Create Account</Button>
      </VStack>
    </VStack>
  );
}