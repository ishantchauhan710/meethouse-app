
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
                
                {/* Label */}
                <Text className="mb-3 text-[12px] font-semibold uppercase tracking-[2px] text-primary">
                    Coming Soon
                </Text>

                {/* Title */}
                <Text className="text-center text-[30px] font-bold leading-[38px] text-foreground">
                    Rewards are{"\n"}on the way
                </Text>

                {/* Description */}
                <Text className="mt-4 max-w-[290px] text-center text-[14px] leading-[21px] text-muted-foreground">
                    We're building something special for you.
                    Stay tuned for new rewards and surprises.
                </Text>
            </VStack>
        </AppScreen>
    );
}