import { MaterialCommunityIcons } from "@expo/vector-icons";
import { forwardRef, useImperativeHandle, useRef } from "react";
import { View } from "react-native";

import AppBottomSheet, {
    AppBottomSheetRef,
} from "../ui/AppBottomSheet";
import Button from "../ui/Button";
import { HStack, VStack } from "../ui/Stack";
import Text from "../ui/Text";

type Props = {
  onOpen: () => void;
  onDismiss?: () => void;
};

const PremiumSheet = forwardRef<AppBottomSheetRef, Props>(
  ({ onOpen, onDismiss }, ref) => {
    const sheetRef = useRef<AppBottomSheetRef>(null);

    useImperativeHandle(ref, () => ({
      present: () => sheetRef.current?.present(),
      dismiss: () => sheetRef.current?.dismiss(),
      forceDismiss: () => sheetRef.current?.forceDismiss?.(),
    }));

    function handleOpen() {
      sheetRef.current?.dismiss();
      onOpen();
    }

    return (
      <AppBottomSheet
        ref={sheetRef}
        onDismiss={onDismiss}
      >
        <VStack gap="xl">
          {/* Header */}
          <VStack className="items-center bg-r" gap="sm">
            <View className="h-16 w-16 self-center items-center justify-center rounded-2xl bg-amber-500/10">
              <MaterialCommunityIcons
                name="crown"
                size={36}
                color="#F59E0B"
              />
            </View>

            <Text className="text-center text-2xl font-bold">
              Meet More. Get More.
            </Text>

            <Text className="text-center text-base text-neutral-500">
              Unlock the full Meethouse experience with Premium.
            </Text>
          </VStack>

          {/* Benefits */}
          <VStack gap="md">
            <HStack gap="md" className="items-center">
              <View className="h-10 w-10 items-center justify-center rounded-full bg-green-500/10">
                <MaterialCommunityIcons
                  name="map-marker-radius-outline"
                  size={21}
                  color="#22C55E"
                />
              </View>

              <VStack className="flex-1" gap="xs">
                <Text className="text-base font-semibold">
                  Discover more people
                </Text>

                <Text className="text-sm text-neutral-500">
                  Expand your discovery range and meet people around you.
                </Text>
              </VStack>
            </HStack>

            <HStack gap="md" className="items-center">
              <View className="h-10 w-10 items-center justify-center rounded-full bg-blue-500/10">
                <MaterialCommunityIcons
                  name="account-eye-outline"
                  size={21}
                  color="#3B82F6"
                />
              </View>

              <VStack className="flex-1" gap="xs">
                <Text className="text-base font-semibold">
                  See who's interested
                </Text>

                <Text className="text-sm text-neutral-500">
                  Unlock premium profile insights and discover more
                  connections.
                </Text>
              </VStack>
            </HStack>

            <HStack gap="md" className="items-center">
              <View className="h-10 w-10 items-center justify-center rounded-full bg-purple-500/10">
                <MaterialCommunityIcons
                  name="filter-variant"
                  size={21}
                  color="#A855F7"
                />
              </View>

              <VStack className="flex-1" gap="xs">
                <Text className="text-base font-semibold">
                  Premium discovery
                </Text>

                <Text className="text-sm text-neutral-500">
                  Get access to exclusive filters and premium features.
                </Text>
              </VStack>
            </HStack>
          </VStack>

          {/* CTA */}
          <VStack gap="sm">
            <Button onPress={handleOpen}>
              <View className="flex-row items-center justify-center">
                <MaterialCommunityIcons
                  name="crown"
                  size={19}
                  color="white"
                />

                <Text className="ml-2 font-semibold text-white">
                  Get Meethouse Premium
                </Text>
              </View>
            </Button>

            <Text className="text-center text-xs text-neutral-500">
              Unlock more ways to meet and connect.
            </Text>
          </VStack>
        </VStack>
      </AppBottomSheet>
    );
  }
);

PremiumSheet.displayName = "PremiumSheet";

export default PremiumSheet;