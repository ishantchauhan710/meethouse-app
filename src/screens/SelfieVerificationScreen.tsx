import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useState } from "react";
import { View } from "react-native";

import AppScreen from "../components/ui/AppScreen";
import Button from "../components/ui/Button";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { captureSelfie } from "../services/media";

export default function SelfieVerificationScreen() {
    const [selfie, setSelfie] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    async function handleCapture() {
        try {
            setLoading(true);

            const uri = await captureSelfie();

            if (uri) {
                setSelfie(uri);
            }
        } catch (error) {
            console.error("Failed to capture selfie:", error);
        } finally {
            setLoading(false);
        }
    }

    function handleRetake() {
        setSelfie(null);
    }

    async function handleContinue() {
        if (!selfie) return;

        // Upload / submit selfie for verification here.
        console.log("Selfie ready for verification:", selfie);
    }

    return (
        <AppScreen
            showHeader
            showBackButton
            headerTitle="Selfie Verification"
            padding
        >
            <VStack
                gap="none"
                className="flex-1 pb-8"
            >
                {/* Intro */}
                <VStack
                    gap="xs"
                    align="center"
                    className="pt-6"
                >
                    <Text className="text-center text-[28px] font-bold tracking-[-0.6px] text-foreground">
                        {selfie ? "Looking good" : "Verify it’s you"}
                    </Text>

                    <Text className="max-w-[320px] text-center text-[14px] leading-5 text-muted-foreground">
                        {selfie
                            ? "Make sure your face is clearly visible before continuing."
                            : "Take a quick selfie to verify your profile. Your selfie won't be shown to other people."}
                    </Text>
                </VStack>

                {/* Selfie Preview */}
                <View className="flex-1 items-center justify-center">
                    <View className="relative h-[330px] w-[250px] flex items-center justify-center">
                        <View className="h-64 w-64 mx-auto overflow-hidden rounded-full bg-muted">
                            {selfie ? (
                                <Image
                                    source={{ uri: selfie }}
                                    contentFit="cover"
                                    style={{
                                        width: "100%",
                                        height: "100%",
                                    }}
                                />
                            ) : (
                                <View className="flex-1 items-center justify-center">
                                    <View className="h-20 w-20 items-center justify-center rounded-full bg-background/80">
                                        <Ionicons
                                            name="person-outline"
                                            size={36}
                                            className="text-muted-foreground"
                                        />
                                    </View>
                                </View>
                            )}
                        </View>
                    </View>

                    {/* Hint */}
                    <HStack
                        align="center"
                        gap="sm"
                        className="mt-7 px-6"
                    >
                        <View className="h-10 w-10 items-center justify-center rounded-full bg-muted">
                            <Ionicons
                                name="sunny-outline"
                                size={20}
                                className="text-foreground"
                            />
                        </View>

                        <Text className="max-w-[260px] text-[13px] leading-5 text-muted-foreground">
                            Make sure your face is clearly visible and
                            you're in a well-lit place.
                        </Text>
                    </HStack>
                </View>

                {/* Actions */}
                <VStack gap="xs">
                    {selfie ? (
                        <>
                            <Button
                                onPress={handleContinue}
                                startIcon="checkmark"
                                loading={loading}
                                className="bg-foreground"
                                textClassName="text-background"
                            >
                                Continue
                            </Button>

                            <Button
                                onPress={handleRetake}
                                variant="ghost"
                                disabled={loading}
                                className="h-12"
                            >
                                Retake Selfie
                            </Button>
                        </>
                    ) : (
                        <Button
                            onPress={handleCapture}
                            loading={loading}
                            startIcon="camera-outline"
                        >
                            Capture Selfie
                        </Button>
                    )}

                    <HStack
                        align="center"
                        justify="center"
                        gap="xs"
                        className="mt-1"
                    >
                        <Ionicons
                            name="lock-closed-outline"
                            size={13}
                            className="text-muted-foreground"
                        />

                        <Text className="text-center text-[12px] text-muted-foreground">
                            Your selfie is private and secure.
                        </Text>
                    </HStack>
                </VStack>
            </VStack>
        </AppScreen>
    );
}