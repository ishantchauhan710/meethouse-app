import { useState } from "react";
import { View } from "react-native";

import TermsAndPrivacy from "../components/auth/TermsAndPrivacy";
import AppScreen from "../components/ui/AppScreen";
import Button from "../components/ui/Button";
import Pressable from "../components/ui/Pressable";
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import TextField from "../components/ui/TextField";
import { authRepository } from "../repository";

type AuthStep = "phone" | "otp";

export default function PhoneNumberAuthScreen() {
    const [step, setStep] = useState<AuthStep>("phone");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [otp, setOtp] = useState("");
    const [confirmation, setConfirmation] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    async function handleSendOtp() {
        if (phoneNumber.length !== 10 || loading) return;

        try {
            setLoading(true);

            const result = await authRepository.loginWithPhone(
                `+91${phoneNumber}`
            );

            setConfirmation(result);
            setStep("otp");
        } catch (error) {
            console.error("Failed to send OTP:", error);
        } finally {
            setLoading(false);
        }
    }

    async function handleVerifyOtp() {
        if (otp.length !== 6 || !confirmation || loading) return;

        try {
            setLoading(true);

            await authRepository.confirmPhoneOtp(
                confirmation,
                otp
            );

            console.log("OTP verified successfully!");

            // Firebase auth state listener should handle
            // navigation after successful authentication.
        } catch (error) {
            console.error("Failed to verify OTP:", error);
        } finally {
            setLoading(false);
        }
    }

    function handleEditNumber() {
        setOtp("");
        setConfirmation(null);
        setStep("phone");
    }

    async function handleResendOtp() {
        if (loading) return;

        setOtp("");

        try {
            setLoading(true);

            const result = await authRepository.loginWithPhone(
                `+91${phoneNumber}`
            );

            setConfirmation(result);
        } catch (error) {
            console.error("Failed to resend OTP:", error);
        } finally {
            setLoading(false);
        }
    }

    return (
        <AppScreen
            showBackButton
            loading={loading}
        >
            <View className="flex-1 px-6">
                {/* Main content */}
                <VStack
                    gap="xl"
                    full
                    className="pt-10"
                >
                    {step === "phone" ? (
                        <>
                            {/* Heading + description */}
                            <VStack
                                gap="sm"
                                align="center"
                                className="px-4"
                            >
                                <Text className="text-center text-[30px] font-bold leading-9 text-foreground">
                                    Enter your phone number
                                </Text>

                                <Text className="text-center text-lg leading-6 text-muted-foreground">
                                    We&apos;ll send you a verification code to confirm your
                                    number.
                                </Text>
                            </VStack>

                            {/* Phone form */}
                            <VStack gap="md">
                                <TextField
                                    value={phoneNumber}
                                    onChangeText={(value) =>
                                        setPhoneNumber(
                                            value.replace(/[^0-9]/g, "").slice(0, 10)
                                        )
                                    }
                                    placeholder="Mobile number"
                                    keyboardType="phone-pad"
                                    maxLength={10}
                                    startContent={
                                        <View className="flex-row items-center">
                                            <Text className="text-xl">
                                                🇮🇳
                                            </Text>

                                            <Text className="ml-2 text-base font-medium text-foreground">
                                                +91
                                            </Text>

                                            <View className="ml-3 h-7 w-px bg-border" />
                                        </View>
                                    }
                                />

                                <Button
                                    onPress={handleSendOtp}
                                    variant="primary"
                                    className="h-16 w-full rounded-full"
                                    endIcon="arrow-forward"
                                    disabled={phoneNumber.length !== 10}
                                    loading={loading}
                                >
                                    Send OTP
                                </Button>
                            </VStack>

                            <TermsAndPrivacy />
                        </>
                    ) : (
                        <>
                            {/* OTP heading */}
                            <VStack
                                gap="sm"
                                align="center"
                                className="px-4"
                            >
                                <Text className="text-center text-[30px] font-bold leading-9 text-foreground">
                                    Enter verification code
                                </Text>

                                <Text className="text-center text-lg leading-6 text-muted-foreground">
                                    Enter the 6-digit code we sent to{" "}
                                    <Text className="font-semibold text-foreground">
                                        +91 {phoneNumber}
                                    </Text>
                                </Text>
                            </VStack>

                            {/* OTP form */}
                            <VStack gap="md">
                                <TextField
                                    value={otp}
                                    onChangeText={(value) =>
                                        setOtp(
                                            value
                                                .replace(/[^0-9]/g, "")
                                                .slice(0, 6)
                                        )
                                    }
                                    keyboardType="number-pad"
                                    maxLength={6}
                                    autoFocus
                                    placeholder="------"
                                    textAlign="center"
                                    showClearButton={false}
                                    inputClassName="text-2xl font-semibold tracking-[12px]"
                                />

                                <Button
                                    onPress={handleVerifyOtp}
                                    variant="primary"
                                    className="h-16 w-full rounded-full"
                                    endIcon="arrow-forward"
                                    disabled={otp.length !== 6}
                                    loading={loading}
                                >
                                    Verify
                                </Button>
                            </VStack>

                            {/* Resend */}
                            <VStack
                                gap="xs"
                                align="center"
                            >
                                <Text className="text-sm text-muted-foreground">
                                    Didn&apos;t receive the code?
                                </Text>

                                <Pressable
                                    onPress={handleResendOtp}
                                    disabled={loading}
                                >
                                    <Text className="text-sm font-semibold text-foreground underline">
                                        Resend code
                                    </Text>
                                </Pressable>
                            </VStack>

                            {/* Change number */}
                            <Pressable
                                onPress={handleEditNumber}
                                disabled={loading}
                                className="items-center"
                            >
                                <Text className="text-sm font-medium text-foreground underline">
                                    Change phone number
                                </Text>
                            </Pressable>

                            <TermsAndPrivacy />
                        </>
                    )}
                </VStack>

                {/* Bottom hint */}
                <View className="items-center pb-8">
                    <Text className="text-center text-xs text-muted-foreground">
                        Standard SMS rates may apply.
                    </Text>
                </View>
            </View>
        </AppScreen>
    );
}