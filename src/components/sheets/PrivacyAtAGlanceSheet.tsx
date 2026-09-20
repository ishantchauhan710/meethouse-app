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
    onContinue: () => void;
    onPrivacyPolicy?: () => void;
    onTerms?: () => void;
    alwaysOpen?: boolean;
}

const PrivacyAtAGlanceSheet = forwardRef<AppBottomSheetRef, Props>(
    (
        {
            onContinue,
            onPrivacyPolicy,
            onTerms,
            alwaysOpen = false,
        },
        ref
    ) => {
        const sheetRef = useRef<AppBottomSheetRef>(null);
        const theme = useTheme();

        useImperativeHandle(ref, () => ({
            present: () => sheetRef.current?.present(),
            dismiss: () => sheetRef.current?.dismiss(),
            forceDismiss: () => sheetRef.current?.forceDismiss?.(),
        }));

        return (
            <AppBottomSheet
                ref={sheetRef}
                disableDismiss
                alwaysOpen={alwaysOpen}
            >
                <VStack gap="lg">
                    {/* Header */}
                    <VStack>
                        <Text className="text-2xl font-semibold">
                            Privacy at a Glance
                        </Text>

                        <Text className="text-sm opacity-70 mt-1">
                            MeetHouse is 18+ and uses your information to
                            provide and protect the service.
                        </Text>
                    </VStack>

                    {/* Privacy information */}
                    <VStack gap="md">

                        {/* Account */}
                        <HStack gap="md" className="items-start">
                            <MaterialCommunityIcons
                                name="account-outline"
                                size={22}
                                color={theme.accent}
                            />

                            <Text className="flex-1 text-sm">
                                <Text className="font-semibold">
                                    Account:{" "}
                                </Text>
                                We collect information such as your phone
                                number, email, date of birth, gender and
                                profile details.
                            </Text>
                        </HStack>

                        {/* Location */}
                        <HStack gap="md" className="items-start">
                            <MaterialCommunityIcons
                                name="map-marker-outline"
                                size={22}
                                color={theme.accent}
                            />

                            <Text className="flex-1 text-sm">
                                <Text className="font-semibold">
                                    Location:{" "}
                                </Text>
                                With your permission, we use your location for
                                location-based features, including discovering
                                nearby people and Nearby Police, Hospitals,
                                Malls, Metro Stations and other places.
                            </Text>
                        </HStack>

                        {/* Photos & Chats */}
                        <HStack gap="md" className="items-start">
                            <MaterialCommunityIcons
                                name="image-multiple-outline"
                                size={22}
                                color={theme.accent}
                            />

                            <Text className="flex-1 text-sm">
                                <Text className="font-semibold">
                                    Photos & Chats:{" "}
                                </Text>
                                Your profile photos and messages are processed
                                to provide social and communication features
                                and help maintain platform safety.
                            </Text>
                        </HStack>

                        {/* Payments */}
                        {/* <HStack gap="md" className="items-start">
                            <MaterialCommunityIcons
                                name="credit-card-outline"
                                size={22}
                                color={theme.accent}
                            />

                            <Text className="flex-1 text-sm">
                                <Text className="font-semibold">
                                    Payments:{" "}
                                </Text>
                                Payments are processed through applicable
                                payment providers such as Razorpay, Google
                                Play or Apple.
                            </Text>
                        </HStack> */}

                        {/* Security */}
                        <HStack gap="md" className="items-start">
                            <MaterialCommunityIcons
                                name="shield-lock-outline"
                                size={22}
                                color={theme.accent}
                            />

                            <Text className="flex-1 text-sm">
                                <Text className="font-semibold">
                                    Security:{" "}
                                </Text>
                                We use information to prevent fraud, abuse,
                                unauthorized access and other safety risks.
                            </Text>
                        </HStack>

                        {/* Service Providers */}
                        <HStack gap="md" className="items-start">
                            <MaterialCommunityIcons
                                name="cloud-outline"
                                size={22}
                                color={theme.accent}
                            />

                            <Text className="flex-1 text-sm">
                                <Text className="font-semibold">
                                    Service Providers:{" "}
                                </Text>
                                We use trusted providers such as Firebase,
                                Google Maps and Vercel to operate MeetHouse.
                            </Text>
                        </HStack>

                        {/* Your Choices */}
                        <HStack gap="md" className="items-start">
                            <MaterialCommunityIcons
                                name="tune-variant"
                                size={22}
                                color={theme.accent}
                            />

                            <Text className="flex-1 text-sm">
                                <Text className="font-semibold">
                                    Your Choices:{" "}
                                </Text>
                                You can manage permissions through your device
                                settings and exercise applicable privacy and
                                deletion rights.
                            </Text>
                        </HStack>
                    </VStack>

                    {/* More Information */}
                    <Text className="text-sm text-center">
                        More Information:{" "}
                        <Text onPress={onPrivacyPolicy} style={{ color: theme.accent }}>
                            Privacy Policy
                        </Text>
                        {" & "}
                        <Text onPress={onTerms} style={{ color: theme.accent }}>
                            Terms of Use
                        </Text>
                    </Text>
                    {/* Acknowledgement */}
                    <Text className="text-xs text-center opacity-60">
                        By continuing, you acknowledge this Privacy Notice
                        and our Terms of Use.
                    </Text>

                    {/* Continue */}
                    <Button onPress={onContinue}>
                        Continue
                    </Button>
                </VStack>
            </AppBottomSheet>
        );
    }
);

PrivacyAtAGlanceSheet.displayName = "PrivacyAtAGlanceSheet";

export default PrivacyAtAGlanceSheet;