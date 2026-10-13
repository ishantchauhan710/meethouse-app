import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  View,
} from "react-native";

import { useTheme } from "@/src/providers/ThemeProvider";
import { getRelativeMapTime } from "../../util/date";
import { HStack, VStack } from "../ui/Stack";
import Text from "../ui/Text";

type Props = {
  count: number;
  lastFetched: Date | null;
  refreshing: boolean;
  onRefresh: () => void;
};

export default function NearbyUsersHeader({
  count,
  lastFetched,
  refreshing,
  onRefresh,
}: Props) {
  const [now, setNow] = useState(Date.now());

  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!lastFetched || refreshing) {
      return;
    }

    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, [lastFetched, refreshing]);

  // Refresh icon animation
  useEffect(() => {
    if (!refreshing) {
      rotation.stopAnimation();
      rotation.setValue(0);
      return;
    }

    const animation = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 800,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [refreshing, rotation]);

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const lastFetchedText = lastFetched
    ? getRelativeMapTime(lastFetched, now)
    : "";

  const theme = useTheme();

  return (
    <View
      pointerEvents="box-none"
      className="absolute left-0 right-0 top-0 z-10 mt-4 px-4 pt-10"
    >
      <View className="rounded-xl border border-border bg-white/90 px-4 py-3.5 shadow-lg">
        <HStack className="items-center" gap="md">
          <View className="h-11 w-11 items-center justify-center rounded-full bg-red-500/5">
            <MaterialCommunityIcons
              name="account-multiple-outline"
              size={21}
              color="#FF3B7F"
            />
          </View>

          <VStack className="flex-1" gap="xs">
            <Text className="text-base font-semibold text-neutral-900">
              People nearby
            </Text>

            <View className="flex-row items-center">
              <Text className="text-sm font-medium text-neutral-600">
                {count} {count === 1 ? "person" : "people"}
              </Text>

              <View className="mx-2 h-1 w-1 rounded-full bg-neutral-300" />

              <Text className="text-xs text-neutral-400">
                {refreshing ? "Refreshing..." : lastFetchedText}
              </Text>
            </View>
          </VStack>

          <Pressable
            onPress={onRefresh}
            disabled={refreshing}
            className="h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-violet-200 active:bg-neutral-100 shadow-sm"
            style={{
              opacity: refreshing ? 0.55 : 1,
            }}
          >
            <Animated.View
              style={{
                transform: [
                  {
                    rotate: refreshing ? rotate : "0deg",
                  },
                ],
              }}
            >
              <MaterialCommunityIcons
                name="refresh"
                size={19}
                color={'#000000'}
              />
            </Animated.View>
          </Pressable>
        </HStack>
      </View>
    </View>
  );
}