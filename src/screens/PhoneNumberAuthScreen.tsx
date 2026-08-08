import { TextInput, View } from "react-native";

import TermsAndPrivacy from "../components/auth/TermsAndPrivacy";
import AppScreen from "../components/ui/AppScreen";
import Button from "../components/ui/Button";
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";

export default function PhoneNumberAuthScreen() {
    return (
        <AppScreen showBackButton>
            <View className="flex-1 px-6">
                {/* Main content */}
                <VStack
                    gap="xl"
                    className="flex-1 pt-10"
                >
                    {/* Heading + description */}
                    <VStack
                        gap="sm"
                        align="center"
                        className="px-4"
                    >
                        <Text className="text-center text-3xl font-bold leading-9 text-foreground">
                            Enter your phone number
                        </Text>

                        <Text className="text-center text-lg leading-6 text-muted-foreground">
                            We&apos;ll send you a verification code to confirm your number.
                        </Text>
                    </VStack>

                    {/* Form */}
                    <VStack gap="md">
                        {/* Phone input */}
                        <View className="h-16 flex-row items-center rounded-2xl border border-border bg-card px-4">
                            {/* Country code */}
                            <View className="mr-3 flex-row items-center">
                                <Text className="text-xl">🇮🇳</Text>

                                <Text className="ml-2 text-base font-medium text-foreground">
                                    +91
                                </Text>
                            </View>

                            {/* Divider */}
                            <View className="mr-3 h-7 w-px bg-border" />

                            {/* Phone number */}
                            <TextInput
                                className="flex-1 text-base text-foreground"
                                placeholder="Mobile number"
                                placeholderTextColor="#999999"
                                keyboardType="phone-pad"
                                maxLength={10}
                                returnKeyType="done"
                            />
                        </View>

                        {/* Send OTP */}
                        <Button
                            onPress={() => { }}
                            variant="primary"
                            className="h-16 w-full rounded-full"
                            endIcon="arrow-forward"
                        >
                            Send OTP
                        </Button>
                    </VStack>

                    {/* Terms */}
                    <TermsAndPrivacy />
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