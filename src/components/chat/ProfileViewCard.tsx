import { HStack, VStack } from "@/src/components/ui/Stack";
import Text from "@/src/components/ui/Text";
import { useTheme } from "@/src/providers/ThemeProvider";
import { ProfileVisit, User } from "@/src/types/db";
import { getRelativeTime } from "@/src/util/date";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useRef } from "react";
import { Pressable, View } from "react-native";
import { AppBottomSheetRef } from "../ui/AppBottomSheet";

type Props = {
  visit: ProfileVisit;
  user: User;
};

export default function ProfileViewCard({
  visit,
  user,
}: Props) {
  const theme = useTheme();

  const profileSheetRef =
    useRef<AppBottomSheetRef>(null);

  function openProfile() {
    router.push(`/profile/${user.id}`);
  }

  return (
    <>
      <View className="px-1 py-3 border-b border-border">
        <HStack
          align="start"
          gap="md"
        >
          {/* Profile */}

          <Pressable
            onPress={openProfile}
            className="active:opacity-80"
            accessibilityRole="button"
            accessibilityLabel={`View ${user.displayName}'s profile`}
          >
            <View className="relative">
              <Image
                source={
                  user.profilePictureUrl
                    ? {
                        uri: user.profilePictureUrl,
                      }
                    : require("@/assets/images/avatar-placeholder.png")
                }
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 29,
                  borderWidth: 1,
                  borderColor: theme.border,
                }}
                contentFit="cover"
              />

              {user.accountVerified && (
                <View className="absolute bottom-0 right-0 h-5 w-5 items-center justify-center rounded-full border-2 border-background bg-blue-500">
                  <Ionicons
                    name="checkmark"
                    size={11}
                    color="white"
                  />
                </View>
              )}
            </View>
          </Pressable>

          {/* Content */}

          <VStack
            gap="none"
            className="min-w-0 flex-1"
          >
            <Pressable
              onPress={openProfile}
              className="active:opacity-70"
              accessibilityRole="button"
              accessibilityLabel={`View ${user.displayName}'s profile`}
            >
              <HStack
                align="center"
                className="min-w-0 pr-1"
              >
                <Text
                  numberOfLines={1}
                  className="flex-1 text-lg font-semibold tracking-[-0.3px] text-foreground"
                >
                  {user.displayName}
                </Text>

                <Text className="ml-2 text-sm text-muted-foreground/70">
                  {getRelativeTime(
                    visit.lastVisitedAt?.toDate(),
                  )}
                </Text>
              </HStack>
            </Pressable>

            <Pressable
              onPress={openProfile}
              className="active:opacity-70"
            >
              <HStack
                align="center"
                gap="xs"
                className="mt-0.5"
              >
                <Ionicons
                  name="eye-outline"
                  size={15}
                  color="#71717A"
                />

                <Text className="text-sm text-foreground/75">
                  Viewed your profile
                </Text>
              </HStack>
            </Pressable>
          </VStack>
        </HStack>
      </View>
    </>
  );
}