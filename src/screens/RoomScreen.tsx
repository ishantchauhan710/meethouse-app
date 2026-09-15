import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import AppScreen from "@/src/components/ui/AppScreen";
import Pressable from "@/src/components/ui/Pressable";
import { VStack } from "@/src/components/ui/Stack";
import Text from "@/src/components/ui/Text";

export default function RoomScreen() {
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);

  // Replace these with your actual users later.
  const currentUser = {
    name: "You",
    image:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400",
  };

  const otherUser = {
    name: "Sarah",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
  };

  return (
    <AppScreen
      showHeader
      showBackButton={false}
      headerTitle="Voice Room"
      headerRight={
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full bg-muted/70"
        >
          <MaterialCommunityIcons
            name="chevron-down"
            size={24}
            color="currentColor"
          />
        </Pressable>
      }
    >
      <View className="flex-1">
        {/* Ambient background */}
        <View className="absolute inset-0">
          <View className="absolute left-[-100px] top-[-80px] h-64 w-64 rounded-full bg-primary/10" />
          <View className="absolute bottom-[-80px] right-[-80px] h-72 w-72 rounded-full bg-primary/5" />
        </View>

        <VStack
          justify="between"
          className="flex-1 px-5 pb-8 pt-6"
        >
          {/* Room status */}
          <VStack align="center" gap="sm">
            <View className="flex-row items-center rounded-full bg-muted/70 px-3.5 py-2">
              <View className="mr-2 h-2 w-2 rounded-full bg-green-500" />

              <Text className="text-xs font-semibold tracking-wide text-muted-foreground">
                PRIVATE VOICE ROOM
              </Text>
            </View>

            <Text className="mt-1 text-center text-sm text-muted-foreground">
              You're connected
            </Text>
          </VStack>

          {/* People */}
          <View className="flex-1 items-center justify-center">
            <View className="w-full items-center">
              {/* Other person */}
              <View className="relative">
                <View className="absolute -inset-3 rounded-full bg-primary/10" />

                <View className="h-36 w-36 overflow-hidden rounded-full border-4 border-background">
                  <Image
                    source={{ uri: otherUser.image }}
                    contentFit="cover"
                    style={{
                      width: "100%",
                      height: "100%",
                    }}
                  />
                </View>

                {/* Speaking indicator */}
                <View className="absolute bottom-1 right-1 h-9 w-9 items-center justify-center rounded-full border-[3px] border-background bg-primary">
                  <MaterialCommunityIcons
                    name="microphone"
                    size={16}
                    color="white"
                  />
                </View>
              </View>

              <Text className="mt-4 text-xl font-bold text-foreground">
                {otherUser.name}
              </Text>

              <Text className="mt-1 text-sm text-muted-foreground">
                Listening...
              </Text>

              {/* Connection */}
              <View className="mt-4 flex-row items-center">
                <View className="mr-2 h-1.5 w-1.5 rounded-full bg-green-500" />

                <Text className="text-xs font-medium text-muted-foreground">
                  Connected
                </Text>
              </View>

              {/* Divider / connection visual */}
              <View className="my-8 h-14 w-px bg-border" />

              {/* Current user */}
              <View className="relative">
                <View
                  className={`absolute -inset-3 rounded-full ${
                    muted ? "bg-muted" : "bg-primary/10"
                  }`}
                />

                <View className="h-24 w-24 overflow-hidden rounded-full border-4 border-background">
                  <Image
                    source={{ uri: currentUser.image }}
                    contentFit="cover"
                    style={{
                      width: "100%",
                      height: "100%",
                    }}
                  />
                </View>

                <View className="absolute bottom-0 right-0 h-8 w-8 items-center justify-center rounded-full border-[3px] border-background bg-foreground">
                  <MaterialCommunityIcons
                    name={muted ? "microphone-off" : "microphone"}
                    size={14}
                    color="white"
                  />
                </View>
              </View>

              <Text className="mt-3 text-base font-semibold text-foreground">
                {currentUser.name}
              </Text>

              <Text className="mt-1 text-xs text-muted-foreground">
                {muted ? "You're muted" : "You're speaking"}
              </Text>
            </View>
          </View>

          {/* Controls */}
          <VStack gap="lg">
            <View className="flex-row items-center justify-center gap-4">
              {/* Mute */}
              <Pressable
                onPress={() => setMuted((value) => !value)}
                className={`h-14 w-14 items-center justify-center rounded-full ${
                  muted ? "bg-foreground" : "bg-muted"
                }`}
              >
                <MaterialCommunityIcons
                  name={muted ? "microphone-off" : "microphone"}
                  size={22}
                  color={muted ? "white" : "currentColor"}
                />
              </Pressable>

              {/* Speaker */}
              <Pressable
                onPress={() => setSpeaker((value) => !value)}
                className={`h-14 w-14 items-center justify-center rounded-full ${
                  speaker ? "bg-muted" : "bg-foreground"
                }`}
              >
                <MaterialCommunityIcons
                  name={
                    speaker
                      ? "volume-high"
                      : "volume-off"
                  }
                  size={22}
                  color={speaker ? "currentColor" : "white"}
                />
              </Pressable>

              {/* Leave */}
              <Pressable
                onPress={() => router.back()}
                className="h-14 w-14 items-center justify-center rounded-full bg-red-500"
              >
                <MaterialCommunityIcons
                  name="phone-hangup"
                  size={23}
                  color="white"
                />
              </Pressable>
            </View>

            <Text className="text-center text-xs text-muted-foreground">
              Your voice room is private between the two of you
            </Text>
          </VStack>
        </VStack>
      </View>
    </AppScreen>
  );
}