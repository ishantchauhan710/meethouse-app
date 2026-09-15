import { MaterialCommunityIcons } from "@expo/vector-icons";
import { forwardRef, useImperativeHandle, useRef } from "react";
import { Image, View } from "react-native";

import { useTheme } from "@/src/providers/ThemeProvider";

import AppBottomSheet, {
    AppBottomSheetRef,
} from "../ui/AppBottomSheet";
import Button from "../ui/Button";
import { HStack, VStack } from "../ui/Stack";
import Text from "../ui/Text";

type Props = {
    onOpen: () => void;
};

const LiveLocationSheet = forwardRef<AppBottomSheetRef, Props>(
    ({ onOpen }, ref) => {
        const sheetRef = useRef<AppBottomSheetRef>(null);

        useImperativeHandle(ref, () => ({
            present: () => sheetRef.current?.present(),
            dismiss: () => sheetRef.current?.dismiss(),
            forceDismiss: () => sheetRef.current?.forceDismiss?.(),
        }));

        const theme = useTheme();

        function handleOpen() {
            sheetRef.current?.dismiss();
            onOpen();
        }

        return (
            <AppBottomSheet ref={sheetRef}>
                <VStack gap="xl">
                    <VStack className="items-center" gap="sm">
                        <View className="items-center">
                            {/* <MaterialCommunityIcons
                                name="map-marker-account-outline"
                                size={56}
                                color={theme.accent}
                            /> */}
                            <Image 
                            source={require("@/assets/images/icon.png")}
                                style={{ width: 64, height: 64 }}
                            />
                        </View>

                        <Text className="text-center text-2xl font-semibold">
                            Meethouse
                        </Text>

                        {/* <Text className="text-center text-base text-neutral-500">
                            Open a shared map to see each other's live location while you're both viewing it.
                        </Text> */}
                    </VStack>

                    <VStack gap="md">
                        <HStack gap="md" className="items-start">
                            <MaterialCommunityIcons
                                name="account-eye-outline"
                                size={22}
                                color={theme.accent}
                            />

                            <Text className="flex-1 text-base">
                                The other person can see your live location while you're on the map.
                            </Text>
                        </HStack>

                        <HStack gap="md" className="items-start">
                            <MaterialCommunityIcons
                                name="map-marker-radius-outline"
                                size={22}
                                color={theme.accent}
                            />

                            <Text className="flex-1 text-base">
                                If they also open the map, you'll both see each other's live location and the distance between you in real time.
                            </Text>
                        </HStack>

                        <HStack gap="md" className="items-start">
                            <MaterialCommunityIcons
                                name="shield-check-outline"
                                size={22}
                                color={theme.accent}
                            />

                            <Text className="flex-1 text-base">
                                Sharing automatically ends when you leave the map. Your location is never stored.
                            </Text>
                        </HStack>
                    </VStack>

                    <Button onPress={handleOpen}>
                        Let's Meet
                    </Button>
                </VStack>
            </AppBottomSheet>
        );
    }
);

LiveLocationSheet.displayName = "LiveLocationSheet";

export default LiveLocationSheet;