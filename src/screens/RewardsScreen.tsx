import { Image, View } from "react-native";
import AppScreen from "../components/ui/AppScreen";
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";

export default function RewardsScreen() {
    return (
        <AppScreen>
            <VStack
                align="center"
                justify="center"
                className="flex-1 px-8 pb-16"
            >
                {/* Gift Image */}
                <View className="rounded-full overflow-hidden">
                    <Image
                        source={require("@/assets/images/app/gift.jpg")}
                        className="h-48 w-48"
                        resizeMode="cover"
                    />
                </View>

                {/* Label */}
                <Text className="mt-3 mb-6 text-2xl font-semibold uppercase tracking-[2px] text-primary">
                    Coming Soon
                </Text>

                {/* Title */}
                {/* <Text className="text-center text-xl font-bold leading-[38px] text-foreground">
                    Rewards are on the way
                </Text> */}

                {/* Description */}
                <Text className="max-w-[290px] text-center text-[14px] leading-[21px] text-muted-foreground">
                    We're building something special for you.
                    Stay tuned for new rewards and surprises.
                </Text>
            </VStack>
        </AppScreen>
    );
}