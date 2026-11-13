import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Switch, View } from "react-native";

import AppScreen from "../components/ui/AppScreen";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { useTheme } from "../providers/ThemeProvider";

import { userLocationRepository, userRepository } from "../repository";
import { useUserStore } from "../store/user";
import { verifyPremium } from "../util/premium";

export default function PrivacySettingsScreen() {
  const theme = useTheme();

  const user = useUserStore(
    state => state.user,
  );

  const [ghostMode, setGhostMode] =
    useState(
      user?.ghostMode ?? false,
    );

  const [anonymousBrowseMode, setAnonymousBrowseMode] =
    useState(
      user?.anonymousBrowseMode ?? false,
    );

  return (
    <AppScreen
      scrollable
      showHeader
      showBackButton
    >
      <VStack
        gap="none"
        className="pb-12"
      >
        {/* Header */}
        <VStack gap="xs">
          <Text className="text-2xl font-bold text-foreground">
            Privacy Controls
          </Text>

          <Text className="text-base leading-6 text-muted-foreground">
            Control how visible you are while
            using the app.
          </Text>
        </VStack>

        {/* Privacy controls */}
        <VStack
          gap="none"
          className="mt-8"
        >
          <Text className="mb-3 px-1 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
            Visibility
          </Text>

          {/* Ghost Mode */}
          <View className="rounded-xl border border-border bg-muted/30 px-4 py-4">
            <HStack
              align="center"
              gap="md"
            >
              <View className="h-11 w-11 items-center justify-center rounded-full bg-muted">
                <Ionicons
                  name="eye-off-outline"
                  size={21}
                />
              </View>

              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">
                  Ghost Mode
                </Text>

                <Text className="mt-0.5 text-sm leading-5 text-muted-foreground">
                  Hide your presence on the map
                  when you're not using the app.
                </Text>
              </View>

              <Switch
                value={ghostMode}
                onValueChange={async value => {

                  setGhostMode(value);

                  if (!user?.id) return;

                  await userRepository.updateUser(
                    user.id,
                    {
                      ghostMode: value,
                    },
                  );

                  // Hide or reveal the stored location in discovery.
                  // Best effort: if no location document exists yet,
                  // the next location update writes the flag.
                  try {
                    await userLocationRepository
                      .setUserLocationVisibility(user.id, !value);
                  } catch {
                    // The next location update writes the flag.
                  }
                }}
                trackColor={{
                  false: "#D4D4D8",
                  true: theme.primary,
                }}
                thumbColor="#FFFFFF"
              />
            </HStack>
          </View>

          {/* Anonymous Browse */}
          <View className="mt-3 rounded-xl border border-border bg-muted/30 px-4 py-4">
            <HStack
              align="center"
              gap="md"
            >
              <View className="h-11 w-11 items-center justify-center rounded-full bg-muted">
                <Ionicons
                  name="eye-off-outline"
                  size={21}
                />
              </View>

              <View className="flex-1">
                <Text className="text-base font-semibold text-foreground">
                  Anonymous Browsing
                </Text>

                <Text className="mt-0.5 text-sm leading-5 text-muted-foreground">
                  View profiles without appearing
                  in their profile visitors list.
                </Text>
              </View>

              <Switch
                value={anonymousBrowseMode}
                onValueChange={async value => {

                  if (!verifyPremium()) return;

                  setAnonymousBrowseMode(value);

                  if (!user?.id) return;

                  await userRepository.updateUser(
                    user.id,
                    {
                      anonymousBrowseMode: value,
                    },
                  );
                }}
                trackColor={{
                  false: "#D4D4D8",
                  true: theme.primary,
                }}
                thumbColor="#FFFFFF"
              />
            </HStack>
          </View>
        </VStack>

        {/* Privacy note */}
        <HStack
          gap="sm"
          className="mt-5 px-1"
        >
          <Ionicons
            name="shield-checkmark-outline"
            size={18}
          />

          <Text className="flex-1 text-[13px] leading-5 text-muted-foreground">
            These settings only control your
            visibility. You can change them at
            any time.
          </Text>
        </HStack>
      </VStack>
    </AppScreen>
  );
}