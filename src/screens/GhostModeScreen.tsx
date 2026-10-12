
import { router } from "@/src/util/router";
import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import AppScreen from "../components/ui/AppScreen";
import Button from "../components/ui/Button";
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";

export default function GhostModeScreen() {
    return (
        <AppScreen>
            <VStack
                align="center"
                justify="center"
                className="flex-1 px-8 pb-16"
            >
                {/* Ghost / Invisible Icon */}
                <View className="h-32 w-32 items-center justify-center rounded-full bg-primary/10">
                    <Ionicons
                        name="eye-off-outline"
                        size={64}
                        color="#888"
                    />
                </View>

                {/* Label */}
                <Text className="mt-6 text-2xl font-semibold uppercase tracking-[2px] text-primary">
                    Ghost Mode
                </Text>

                {/* Description */}
                <Text className="mt-2 max-w-[300px] text-center text-[14px] leading-[21px] text-muted-foreground">
                    You're invisible while Ghost Mode is on.
                    You can't see other people, and they can't see you.
                </Text>

                {/* Turn Off */}
                <Button
                    className="mt-8"
                    startIcon="eye-outline"
                    onPress={() => router.push("/privacy-controls")}
                >
                    Turn Off Ghost Mode
                </Button>
            </VStack>
        </AppScreen>
    );
}
