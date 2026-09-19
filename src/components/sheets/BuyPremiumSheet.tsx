import { MaterialCommunityIcons } from "@expo/vector-icons";
import { forwardRef, useImperativeHandle, useRef } from "react";
import { Pressable, View } from "react-native";

import { useTheme } from "@/src/providers/ThemeProvider";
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

        const theme = useTheme();

        return (
            <AppBottomSheet
                ref={sheetRef}
                onDismiss={onDismiss}
            >
                <VStack gap="lg" className="pb-2">
                    {/* Premium Icon */}
                    <View className="items-center">
                        <View className="h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                            <Text className="text-5xl">👑</Text>
                        </View>
                    </View>

                    {/* Header */}
                    <VStack gap="xs" className="items-center">
                        <Text className="text-center text-2xl font-bold">
                            Unlock Meethouse Premium
                        </Text>

                        <Text className="px-6 text-center text-sm leading-5 text-foreground">
                            Get more ways to discover, connect and meet people.
                        </Text>
                    </VStack>

                    {/* Website Card */}
                    <View className="rounded-2xl border border-border bg-neutral-50 p-4">
                        <VStack gap="sm">
                            <View className="flex-row items-center justify-center">
                                <MaterialCommunityIcons
                                    name="web"
                                    size={18}
                                    color={theme.primary}
                                />

                                <Text className="ml-2 text-xs font-medium text-foreground">
                                    Purchase Premium at
                                </Text>
                            </View>

                            <View className="self-center rounded-full bg-primary/10 px-5 py-2">
                                <Text className="text-base font-bold text-primary">
                                    www.meethouse.in
                                </Text>
                            </View>
                        </VStack>
                    </View>

                    {/* CTA */}
                    <Pressable
                        onPress={handleVisitWebsite}
                        className="h-12 items-center justify-center rounded-xl bg-primary active:opacity-80"
                    >
                        <View className="flex-row items-center">
                            <MaterialCommunityIcons
                                name="crown"
                                size={19}
                                color="white"
                            />

                            <Text className="ml-2 font-bold text-white">
                                Understood
                            </Text>
                        </View>
                    </Pressable>

                    <Text className="px-5 text-center text-[11px] leading-4 text-foreground">
                        Choose your plan and securely complete your purchase
                        on the Meethouse website.
                    </Text>
                </VStack>
            </AppBottomSheet>
        );
    }
);

BuyPremiumSheet.displayName = "BuyPremiumSheet";

export default BuyPremiumSheet;