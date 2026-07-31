import { MaterialCommunityIcons } from "@expo/vector-icons";
import { forwardRef, useImperativeHandle, useRef } from "react";

import { useTheme } from "@/src/providers/ThemeProvider";
import AppBottomSheet, {
    AppBottomSheetRef,
} from "../ui/AppBottomSheet";
import Button from "../ui/Button";
import { HStack, VStack } from "../ui/Stack";
import Text from "../ui/Text";

interface Props {
    onAllow: () => void;
    alwaysOpen?: boolean;
}

const LocationPermissionSheet = forwardRef<AppBottomSheetRef, Props>(
    (
        {
            onAllow,
            alwaysOpen = false,
        },
        ref
    ) => {
        const sheetRef = useRef<AppBottomSheetRef>(null);

        useImperativeHandle(ref, () => ({
            present: () => sheetRef.current?.present(),
            dismiss: () => sheetRef.current?.dismiss(),
            forceDismiss: () => sheetRef.current?.forceDismiss?.(),
        }));

        function handleAllow() {
            // sheetRef.current?.forceDismiss?.();
            onAllow();
        }


        const theme = useTheme();

        return (
            <AppBottomSheet
                ref={sheetRef}
                disableDismiss
                alwaysOpen={alwaysOpen}
            >
                <VStack gap="lg">
                    <VStack className="items-center">
                        <Text className="text-3xl font-semibold">
                            Enable Location
                        </Text>

                        <Text className="text-base">
                            Location access helps you find and connect with people around you.
                        </Text>
                    </VStack>

                    <VStack gap="md">
                        <HStack gap="md" className="items-start">
                            <MaterialCommunityIcons
                                name="account-group-outline"
                                size={22}
                                color={theme.accent}
                            />

                            <Text className="flex-1 text-base">
                                Discover people within approximately 500 meters.
                            </Text>
                        </HStack>

                        <HStack gap="md" className="items-start">
                            <MaterialCommunityIcons
                                name="shield-check-outline"
                                size={22}
                                color={theme.accent}
                            />

                            <Text className="flex-1 text-base">
                                Your precise location is never visible to other users.
                            </Text>
                        </HStack>

                        <HStack gap="md" className="items-start">
                            <MaterialCommunityIcons
                                name="chat-processing-outline"
                                size={22}
                                color={theme.accent}
                            />

                            <Text className="flex-1 text-base">
                                Share your live location only if you choose to after connecting.
                            </Text>
                        </HStack>
                    </VStack>

                    <Button onPress={handleAllow}>
                        Allow Location
                    </Button>
                </VStack>
            </AppBottomSheet>
        );
    }
);

LocationPermissionSheet.displayName = "LocationPermissionSheet";

export default LocationPermissionSheet;