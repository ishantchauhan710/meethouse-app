import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
    forwardRef,
    useImperativeHandle,
    useRef,
    useState,
} from "react";
import { View } from "react-native";

import { useTheme } from "@/src/providers/ThemeProvider";
import AppBottomSheet, {
    AppBottomSheetRef,
} from "../ui/AppBottomSheet";
import Button from "../ui/Button";
import { HStack, VStack } from "../ui/Stack";
import Text from "../ui/Text";
import TextField from "../ui/TextField";

type VerificationMode = "phone" | "email";

interface Props {
    mode: VerificationMode;
    onSendOtp?: (value: string) => void;
    onVerifyOtp?: (value: string, otp: string) => void;
    alwaysOpen?: boolean;
}

const VerifyContactSheet = forwardRef<AppBottomSheetRef, Props>(
    (
        {
            mode,
            onSendOtp,
            onVerifyOtp,
            alwaysOpen = false,
        },
        ref
    ) => {
        const sheetRef = useRef<AppBottomSheetRef>(null);

        const [step, setStep] = useState<"contact" | "otp">("contact");
        const [value, setValue] = useState("");
        const [otp, setOtp] = useState("");

        const theme = useTheme();

        useImperativeHandle(ref, () => ({
            present: () => {
                setStep("contact");
                setValue("");
                setOtp("");
                sheetRef.current?.present();
            },
            dismiss: () => sheetRef.current?.dismiss(),
            forceDismiss: () => sheetRef.current?.forceDismiss?.(),
        }));

        const isPhone = mode === "phone";

        function handleSendOtp() {
            const trimmedValue = value.trim();
            if (!trimmedValue) return;

            onSendOtp?.(trimmedValue);
            setOtp("");
            setStep("otp");
        }

        function handleVerifyOtp() {
            if (otp.length !== 6) return;
            onVerifyOtp?.(value.trim(), otp);
        }

        function handleChangeContact() {
            setOtp("");
            setStep("contact");
        }

        return (
            <AppBottomSheet
                ref={sheetRef}
                disableDismiss
                alwaysOpen={alwaysOpen}
            >
                <VStack gap="md" className="w-full">
                    {/* HEADER */}
                    <HStack gap="md" className="items-center w-full">
                        <View
                            className="h-12 w-12 shrink-0 items-center justify-center rounded-full"
                            style={{
                                backgroundColor: `${theme.accent}18`,
                            }}
                        >
                            <MaterialCommunityIcons
                                name={
                                    step === "otp"
                                        ? "shield-check-outline"
                                        : isPhone
                                        ? "phone-check-outline"
                                        : "email-check-outline"
                                }
                                size={24}
                                color={theme.accent}
                            />
                        </View>

                        <VStack gap="xs" className="flex-1">
                            <Text className="text-2xl font-semibold">
                                {step === "otp"
                                    ? "Enter OTP"
                                    : isPhone
                                    ? "Verify your phone"
                                    : "Verify your email"}
                            </Text>

                            <Text className="text-sm text-muted-foreground">
                                {step === "otp"
                                    ? `Code sent to ${value}`
                                    : isPhone
                                    ? "We'll send you a code to verify your number."
                                    : "We'll send you a code to verify your email."}
                            </Text>
                        </VStack>
                    </HStack>

                    {/* CONTENT */}
                    {step === "contact" ? (
                        <VStack gap="md" className="w-full">
                            {/* INPUT */}
                            <TextField
                                label={isPhone ? "Phone number" : "Email address"}
                                value={value}
                                onChangeText={setValue}
                                placeholder={
                                    isPhone
                                        ? "+91 98765 43210"
                                        : "you@example.com"
                                }
                                keyboardType={
                                    isPhone ? "phone-pad" : "email-address"
                                }
                                startIcon={
                                    isPhone ? "phone-landscape-outline" : "mail-outline"
                                }
                                autoCapitalize="none"
                                showClearButton
                            />

                            {/* CTA */}
                            <Button
                                onPress={handleSendOtp}
                                disabled={!value.trim()}
                                className="w-full"
                            >
                                Send OTP
                            </Button>

                            {/* PRIVACY */}
                            <Text className="text-center text-xs text-muted-foreground">
                                Your {isPhone ? "phone number" : "email address"}{" "}
                                is only used for verification.
                            </Text>
                        </VStack>
                    ) : (
                        <VStack gap="md" className="w-full items-center">
                            {/* OTP INPUT */}
                            <VStack className="w-full items-center">
                                <TextField
                                    label="Verification code"
                                    value={otp}
                                    onChangeText={(text) =>
                                        setOtp(
                                            text
                                                .replace(/\D/g, "")
                                                .slice(0, 6)
                                        )
                                    }
                                    placeholder="000000"
                                    keyboardType="number-pad"
                                    maxLength={6}
                                    textAlign="center"
                                    autoFocus
                                    inputClassName="text-2xl font-semibold"
                                    inputStyle={{
                                        letterSpacing: 8,
                                    }}
                                />
                            </VStack>

                            {/* VERIFY */}
                            <Button
                                onPress={handleVerifyOtp}
                                disabled={otp.length !== 6}
                                className="w-full"
                            >
                                Verify & Continue
                            </Button>

                            {/* RESEND & BACK ACTIONS */}
                            <VStack gap="xs" className="w-full items-center mt-2">
                                <Text className="text-sm text-muted-foreground">
                                    Didn't receive the code?
                                </Text>

                                <HStack gap="xs" className="items-center justify-center px-10">
                                    <Button
                                        variant="ghost"
                                        onPress={handleChangeContact}
                                    >
                                        <HStack gap="xs" className="items-center">
                                            <MaterialCommunityIcons
                                                name="arrow-left"
                                                size={18}
                                                color={theme.foreground}
                                            />
                                            <Text className="text-sm">Back</Text>
                                        </HStack>
                                    </Button>

                                    <Text className="text-muted-foreground">•</Text>

                                    <Button
                                        variant="ghost"
                                        onPress={() =>
                                            onSendOtp?.(value.trim())
                                        }
                                    >
                                        Resend OTP
                                    </Button>
                                </HStack>
                            </VStack>
                        </VStack>
                    )}
                </VStack>
            </AppBottomSheet>
        );
    }
);

VerifyContactSheet.displayName = "VerifyContactSheet";

export default VerifyContactSheet;