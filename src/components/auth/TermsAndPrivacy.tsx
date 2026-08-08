import React from "react";
import { View } from "react-native";
import Pressable from "../ui/Pressable";
import Text from "../ui/Text";

interface TermsAndPrivacyProps {
    dark?: boolean;
    onTermsPress?: () => void;
    onPrivacyPress?: () => void;
}

export default function TermsAndPrivacy({
    dark = false,
    onTermsPress,
    onPrivacyPress,
}: TermsAndPrivacyProps) {
    return (
        <View className="px-5">
            <View className="flex-row flex-wrap items-center justify-center">
                <Text
                    className={`text-xs leading-5 ${dark ? "text-white/60" : "text-muted-foreground"
                        }`}
                >
                    By continuing, you agree to our{" "}
                </Text>

                <Pressable onPress={onTermsPress}>
                    <Text
                        className={`text-xs leading-5 underline ${dark ? "text-white/90" : "text-foreground"
                            }`}
                    >
                        Terms of Service
                    </Text>
                </Pressable>

                <Text
                    className={`text-xs leading-5 ${dark ? "text-white/60" : "text-muted-foreground"
                        }`}
                >
                    {" "}and{" "}
                </Text>

                <Pressable onPress={onPrivacyPress}>
                    <Text
                        className={`text-xs leading-5 underline ${dark ? "text-white/90" : "text-foreground"
                            }`}
                    >
                        Privacy Policy
                    </Text>
                </Pressable>
            </View>
        </View>
    );
}