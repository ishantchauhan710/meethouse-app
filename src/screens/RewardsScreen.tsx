import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";

import AppScreen from "../components/ui/AppScreen";
import Button from "../components/ui/Button";
import IconButton from "../components/ui/IconButton";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";

const CURRENT_COUNT = 77;
const REWARD_THRESHOLD = 100;

const PREVIOUS_REWARDS = [
    {
        id: "1",
        title: "Daily login",
        description: "Reward count increased",
        count: 1,
        date: "Today, 10:42 AM",
        icon: "calendar-outline" as const,
    },
    {
        id: "2",
        title: "Referral",
        description: "You referred a new user",
        count: 1,
        date: "Yesterday, 8:15 PM",
        icon: "people-outline" as const,
    },
    {
        id: "3",
        title: "Daily login",
        description: "Reward count increased",
        count: 1,
        date: "Sep 13, 6:30 PM",
        icon: "calendar-outline" as const,
    },
];

export default function RewardsScreen() {
    const progress = Math.min(
        CURRENT_COUNT / REWARD_THRESHOLD,
        1
    );

    const remaining = Math.max(
        REWARD_THRESHOLD - CURRENT_COUNT,
        0
    );

    const isUnlocked =
        CURRENT_COUNT >= REWARD_THRESHOLD;

    return (
        <AppScreen
            scrollable
            showBackButton
            headerTitle="Rewards"
        >
            <VStack gap="lg" className="pb-10 pt-4">

                {/* Intro */}
                <VStack gap="xs" align="center">
                    <Text className="text-2xl font-bold text-foreground">
                        Earn Free Premium
                    </Text>

                    <Text className="px-8 text-center text-sm text-muted-foreground">
                        Log in daily or invite friends to increase your
                        reward count and unlock Premium for free.
                    </Text>
                </VStack>

                {/* Reward Progress Card */}
                <View className="rounded-[32px] bg-card px-6 py-7">
                    <VStack gap="lg">

                        <HStack
                            justify="between"
                            align="center"
                        >
                            <VStack gap="xs">
                                <Text className="text-sm text-muted-foreground">
                                    Your reward count
                                </Text>

                                <HStack
                                    gap="xs"
                                >
                                    <Text className="text-4xl font-bold text-foreground">
                                        {CURRENT_COUNT}
                                    </Text>

                                    <Text className="text-base text-muted-foreground">
                                        / {REWARD_THRESHOLD}
                                    </Text>
                                </HStack>
                            </VStack>

                            <View
                                className="h-14 w-14 items-center justify-center rounded-full"
                                style={{
                                    backgroundColor: isUnlocked
                                        ? "rgba(34, 197, 94, 0.12)"
                                        : "rgba(124, 92, 255, 0.12)",
                                }}
                            >
                                <Ionicons
                                    name={
                                        isUnlocked
                                            ? "checkmark-circle-outline"
                                            : "diamond-outline"
                                    }
                                    size={28}
                                    className={
                                        isUnlocked
                                            ? "text-green-500"
                                            : "text-primary"
                                    }
                                />
                            </View>
                        </HStack>

                        {/* Progress */}
                        <VStack gap="sm">
                            <View className="h-3 overflow-hidden rounded-full bg-background">
                                <View
                                    className="h-full rounded-full bg-primary"
                                    style={{
                                        width: `${progress * 100}%`,
                                    }}
                                />
                            </View>

                            <HStack justify="between">
                                <Text className="text-xs text-muted-foreground">
                                    {isUnlocked
                                        ? "Premium unlocked!"
                                        : `${remaining} more to unlock`}
                                </Text>

                                <Text className="text-xs font-medium text-primary">
                                    {Math.round(progress * 100)}%
                                </Text>
                            </HStack>
                        </VStack>

                        {/* Shake to claim */}
                        <View className="rounded-2xl bg-background px-4 py-5">
                            <VStack
                                gap="sm"
                                align="center"
                            >
                                <View className="h-14 w-14 items-center justify-center rounded-full">
                                    <Ionicons
                                        name="phone-portrait-outline"
                                        size={34}
                                        className="text-primary"
                                    />
                                </View>

                                <Text className="text-base font-semibold text-foreground">
                                    Shake to claim
                                </Text>

                                <Text className="px-4 text-center text-xs leading-5 text-muted-foreground">
                                    Shake your phone to claim your available
                                    reward when you've reached the required count.
                                </Text>
                            </VStack>
                        </View>

                        {/* Premium */}
                        <Button
                            startIcon={
                                isUnlocked
                                    ? "diamond-outline"
                                    : "lock-closed-outline"
                            }
                            disabled={!isUnlocked}
                        >
                            {isUnlocked
                                ? "Avail Free Premium"
                                : "Premium Locked"}
                        </Button>

                    </VStack>
                </View>

                {/* Reward History */}
                <VStack gap="md">

                    <HStack
                        justify="between"
                        align="center"
                    >
                        <VStack gap="xs">
                            <Text className="text-xl font-bold text-foreground">
                                Reward history
                            </Text>

                            <Text className="text-sm text-muted-foreground">
                                See how you've earned your progress
                            </Text>
                        </VStack>

                        <IconButton
                            icon="chevron-forward"
                            size="sm"
                            variant="ghost"
                        />
                    </HStack>

                    <VStack gap="sm">
                        {PREVIOUS_REWARDS.map((reward) => (
                            <View
                                key={reward.id}
                                className="rounded-2xl bg-card p-4"
                            >
                                <HStack
                                    align="center"
                                    gap="md"
                                >
                                    {/* Icon */}
                                    <View className="h-12 w-12 items-center justify-center rounded-full bg-background">
                                        <Ionicons
                                            name={reward.icon}
                                            size={23}
                                            className="text-primary"
                                        />
                                    </View>

                                    {/* Details */}
                                    <VStack
                                        gap="xs"
                                        className="flex-1"
                                    >
                                        <Text className="font-semibold text-foreground">
                                            {reward.title}
                                        </Text>

                                        <Text className="text-xs text-muted-foreground">
                                            {reward.description}
                                        </Text>

                                        <Text className="text-xs text-muted-foreground">
                                            {reward.date}
                                        </Text>
                                    </VStack>

                                    {/* Count */}
                                    <VStack
                                        gap="none"
                                        align="end"
                                    >
                                        <Text className="text-lg font-bold text-primary">
                                            +{reward.count}
                                        </Text>

                                        <Text className="text-xs text-muted-foreground">
                                            count
                                        </Text>
                                    </VStack>
                                </HStack>
                            </View>
                        ))}
                    </VStack>
                </VStack>

                {/* How to earn */}
                <View className="rounded-2xl border border-border bg-card p-4">
                    <HStack
                        align="center"
                        gap="md"
                    >
                        <View className="h-10 w-10 items-center justify-center rounded-full bg-background">
                            <Ionicons
                                name="information-circle-outline"
                                size={21}
                                className="text-muted-foreground"
                            />
                        </View>

                        <VStack
                            gap="xs"
                            className="flex-1"
                        >
                            <Text className="font-semibold text-foreground">
                                How to earn
                            </Text>

                            <Text className="text-sm leading-5 text-muted-foreground">
                                Log in daily or refer a friend to earn +1
                                reward count.
                            </Text>
                        </VStack>
                    </HStack>
                </View>

            </VStack>
        </AppScreen>
    );
}
