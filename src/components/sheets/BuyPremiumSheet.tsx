import { MaterialCommunityIcons } from "@expo/vector-icons";
import { forwardRef, useImperativeHandle, useRef } from "react";
import { View } from "react-native";

import AppBottomSheet, {
    AppBottomSheetRef,
} from "../ui/AppBottomSheet";
import { VStack } from "../ui/Stack";
import Text from "../ui/Text";

type Props = {
    onOpen?: () => void;
    onDismiss?: () => void;
};

const BuyPremiumSheet = forwardRef<AppBottomSheetRef, Props>(
    ({ onOpen, onDismiss }, ref) => {
        const sheetRef = useRef<AppBottomSheetRef>(null);

        useImperativeHandle(ref, () => ({
            present: () => sheetRef.current?.present(),
            dismiss: () => sheetRef.current?.dismiss(),
            forceDismiss: () => sheetRef.current?.forceDismiss?.(),
        }));

        function handleVisitWebsite() {
            sheetRef.current?.dismiss();
            onOpen?.();
        }

        return (
            <AppBottomSheet
                ref={sheetRef}
                onDismiss={onDismiss}
            >
                <VStack gap="lg">
                    {/* Header */}
                    <VStack className="items-center" gap="sm">
                        <View className="self-center h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10">
                            <MaterialCommunityIcons
                                name="crown"
                                size={30}
                                color="#F59E0B"
                            />
                        </View>

                        <Text className="text-center text-xl font-bold">
                            Get Premium
                        </Text>

                        <Text className="text-center text-sm text-neutral-500">
                            To purchase Meethouse Premium, visit our website:
                        </Text>

                        <Text className="text-center text-base font-bold">
                            www.meethouse.in
                        </Text>
                    </VStack>

                    {/* CTA */}
                    {/* <Button onPress={handleVisitWebsite}>
                        <View className="flex-row items-center justify-center">
                            <MaterialCommunityIcons
                                name="web"
                                size={18}
                                color="white"
                            />

                            <Text className="ml-2 font-semibold text-white">
                                Visit Website
                            </Text>
                        </View>
                    </Button> */}

                    <Text className="text-center text-xs text-neutral-500">
                        Choose your Premium plan and complete your purchase
                        on the Meethouse website.
                    </Text>
                </VStack>
            </AppBottomSheet>
        );
    }
);

BuyPremiumSheet.displayName = "BuyPremiumSheet";

export default BuyPremiumSheet;