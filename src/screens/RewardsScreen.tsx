import { Ionicons } from "@expo/vector-icons";
import { getAuth } from "@react-native-firebase/auth";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import ConfettiCannon from "react-native-confetti-cannon";
import AppScreen from "../components/ui/AppScreen";
import Button from "../components/ui/Button";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";

import { Accelerometer } from "expo-sensors";
import Pressable from "../components/ui/Pressable";
import { couponRepository, rewardRepository } from "../repository";
import { getRewardPoints } from "../services/db/reward";
import { useUserStore } from "../store/user";
import { Coupon, Reward } from "../types/db";

const REWARD_THRESHOLD = 100;

export default function RewardsScreen() {
    const [rewards, setRewards] = useState<Reward[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);

    const [showConfetti, setShowConfetti] = useState(false);

    const userId = getAuth().currentUser?.uid;

    const loadRewards = useCallback(async () => {
        if (!userId) return;

        try {
            setLoading(true);

            const [rewardData, couponData] = await Promise.all([
                rewardRepository.getRewards(userId),
                couponRepository.getUserCoupons(userId),
            ]);

            setRewards(rewardData);
            setCoupons(couponData);
        } catch (error) {
            console.error("Failed to load rewards/coupons:", error);
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        loadRewards();
    }, [loadRewards]);

    const { user, incrementReward, decrementReward } = useUserStore((state) => state)

    const rewardCount = user?.rewardCount || 0

    const progress = Math.min(
        rewardCount / REWARD_THRESHOLD,
        1,
    );

    const remaining = Math.max(
        REWARD_THRESHOLD - rewardCount,
        0,
    );

    const isUnlocked =
        rewardCount >= REWARD_THRESHOLD;

    const handleCreateReward = async () => {
        if (!userId || creating) return;

        try {
            setCreating(true);

            const result = await rewardRepository.createReward(
                userId,
                "daily_login",
                "Daily login",
                "Reward count increased",
            );

            setShowConfetti(true);

            setRewards((prevRewards) => [result, ...prevRewards]);

            incrementReward(getRewardPoints("daily_login"));

        } catch (error) {
            console.error("Failed to create reward:", error);
        } finally {
            setCreating(false);
        }
    };

    const lastShakeTime = useRef(0);

    useEffect(() => {
        let subscription: ReturnType<typeof Accelerometer.addListener> | null =
            null;

        const setupShakeDetection = async () => {
            console.log("Setting up shake detection...");
            const available = await Accelerometer.isAvailableAsync();

            if (!available) {
                console.log("Accelerometer is not available");
                return;
            }

            Accelerometer.setUpdateInterval(100);

            subscription = Accelerometer.addListener(async ({ x, y, z }) => {
                const acceleration = Math.sqrt(x * x + y * y + z * z);

                // Shake threshold
                if (acceleration > 1.2) {
                    const now = Date.now();

                    // Prevent multiple logs from one shake
                    if (now - lastShakeTime.current > 1000) {
                        lastShakeTime.current = now;

                        await handleCreateReward()

                        console.log("📱 PHONE SHAKE DETECTED!");
                    }
                }
            });
        };

        setupShakeDetection();

        return () => {
            subscription?.remove();
        };
    }, []);

    const [generatingCoupon, setGeneratingCoupon] = useState(false);

    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [activeTab, setActiveTab] = useState<"rewards" | "coupons">("rewards");

    const handleUnlockPremium = async () => {
        if (!userId || generatingCoupon) return;

        try {
            setGeneratingCoupon(true);

            const coupon = await couponRepository.createCoupon(
                userId,
                "reward",
            );

            setCoupons((prev) => [coupon, ...prev]);

            decrementReward(100);


            setShowConfetti(true);

            // Refresh coupons
            const updatedCoupons =
                await couponRepository.getUserCoupons(userId);

            setCoupons(updatedCoupons);

        } catch (error) {
            console.error("Failed to create coupon:", error);
        } finally {
            setGeneratingCoupon(false);
        }
    };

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
                        Log in daily or invite friends to increase
                        your reward count and unlock Premium for free.
                    </Text>
                </VStack>

                {/* Reward Progress */}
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

                                <HStack gap="xs">
                                    <Text className="text-4xl font-bold text-foreground">
                                        {rewardCount}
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

                        {/* Generate Reward */}
                        <Button
                            startIcon="gift-outline"
                            disabled={creating}
                            onPress={handleCreateReward}
                        >
                            {creating
                                ? "Adding reward..."
                                : "Generate Reward"}
                        </Button>

                        {/* Shake */}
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
                            disabled={!isUnlocked || generatingCoupon}
                            onPress={async () => {
                                await handleUnlockPremium()
                            }}
                        >
                            {isUnlocked
                                ? "Avail Free Premium"
                                : "Premium Locked"}
                        </Button>

                    </VStack>
                </View>

                {/* Reward History */}
                <VStack gap="md">
                    {/* Tabs */}
                    <View className="flex-row rounded-2xl bg-background p-1">
                        <Pressable
                            onPress={() => setActiveTab("rewards")}
                            className={`flex-1 items-center rounded-xl py-3 ${activeTab === "rewards"
                                ? "bg-card"
                                : ""
                                }`}
                        >
                            <HStack gap="xs" align="center">
                                <Ionicons
                                    name="gift-outline"
                                    size={18}
                                    className={
                                        activeTab === "rewards"
                                            ? "text-primary"
                                            : "text-muted-foreground"
                                    }
                                />

                                <Text
                                    className={`font-semibold ${activeTab === "rewards"
                                        ? "text-foreground"
                                        : "text-muted-foreground"
                                        }`}
                                >
                                    Rewards
                                </Text>
                            </HStack>
                        </Pressable>

                        <Pressable
                            onPress={() => setActiveTab("coupons")}
                            className={`flex-1 items-center rounded-xl py-3 ${activeTab === "coupons"
                                ? "bg-card"
                                : ""
                                }`}
                        >
                            <HStack gap="xs" align="center">
                                <Ionicons
                                    name="pricetag-outline"
                                    size={18}
                                    className={
                                        activeTab === "coupons"
                                            ? "text-primary"
                                            : "text-muted-foreground"
                                    }
                                />

                                <Text
                                    className={`font-semibold ${activeTab === "coupons"
                                        ? "text-foreground"
                                        : "text-muted-foreground"
                                        }`}
                                >
                                    Coupons
                                </Text>
                            </HStack>
                        </Pressable>
                    </View>

                    {/* Rewards Tab */}
                    {activeTab === "rewards" && (
                        <VStack gap="md">
                            <VStack gap="xs">
                                <Text className="text-xl font-bold text-foreground">
                                    Reward history
                                </Text>

                                <Text className="text-sm text-muted-foreground">
                                    See how you've earned your progress
                                </Text>
                            </VStack>

                            {loading ? (
                                <View className="items-center py-8">
                                    <ActivityIndicator />
                                </View>
                            ) : rewards.length === 0 ? (
                                <View className="rounded-2xl bg-card p-6">
                                    <VStack gap="xs" align="center">
                                        <Ionicons
                                            name="gift-outline"
                                            size={28}
                                            className="text-muted-foreground"
                                        />

                                        <Text className="font-semibold text-foreground">
                                            No rewards yet
                                        </Text>

                                        <Text className="text-center text-sm text-muted-foreground">
                                            Generate your first reward to start
                                            earning free Premium.
                                        </Text>
                                    </VStack>
                                </View>
                            ) : (
                                <VStack gap="sm">
                                    {rewards.map((reward) => (
                                        <View
                                            key={reward.id}
                                            className="rounded-2xl bg-card p-4"
                                        >
                                            <HStack
                                                align="center"
                                                gap="md"
                                            >
                                                <View className="h-12 w-12 items-center justify-center rounded-full bg-background">
                                                    <Ionicons
                                                        name={
                                                            reward.type ===
                                                                "referral"
                                                                ? "people-outline"
                                                                : "calendar-outline"
                                                        }
                                                        size={23}
                                                        className="text-primary"
                                                    />
                                                </View>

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
                                                        {reward.createdAt
                                                            ? reward.createdAt
                                                                .toDate()
                                                                .toLocaleString()
                                                            : "Just now"}
                                                    </Text>
                                                </VStack>

                                                <VStack
                                                    gap="none"
                                                    align="end"
                                                >
                                                    <Text className="text-lg font-bold text-primary">
                                                        +{reward.points}
                                                    </Text>

                                                    <Text className="text-xs text-muted-foreground">
                                                        points
                                                    </Text>
                                                </VStack>
                                            </HStack>
                                        </View>
                                    ))}
                                </VStack>
                            )}
                        </VStack>
                    )}

                    {/* Coupons Tab */}
                    {activeTab === "coupons" && (
                        <VStack gap="md">
                            <VStack gap="xs">
                                <Text className="text-xl font-bold text-foreground">
                                    My coupons
                                </Text>

                                <Text className="text-sm text-muted-foreground">
                                    Your available Premium coupons
                                </Text>
                            </VStack>

                            {coupons.length === 0 ? (
                                <View className="rounded-2xl bg-card p-6">
                                    <VStack gap="xs" align="center">
                                        <Ionicons
                                            name="pricetag-outline"
                                            size={28}
                                            className="text-muted-foreground"
                                        />

                                        <Text className="font-semibold text-foreground">
                                            No coupons yet
                                        </Text>

                                        <Text className="text-center text-sm text-muted-foreground">
                                            Earn enough reward points to claim
                                            a Premium coupon.
                                        </Text>
                                    </VStack>
                                </View>
                            ) : (
                                <VStack gap="sm">
                                    {coupons.map((coupon) => (
                                        <View
                                            key={coupon.id}
                                            className="rounded-2xl bg-card p-4"
                                        >
                                            <HStack
                                                align="center"
                                                gap="md"
                                            >
                                                <View className="h-12 w-12 items-center justify-center rounded-full bg-background">
                                                    <Ionicons
                                                        name="pricetag-outline"
                                                        size={23}
                                                        className="text-primary"
                                                    />
                                                </View>

                                                <VStack
                                                    gap="xs"
                                                    className="flex-1"
                                                >
                                                    <Text className="font-semibold text-foreground">
                                                        {coupon.code}
                                                    </Text>

                                                    <Text className="text-xs text-muted-foreground">
                                                        {coupon.type === "reward"
                                                            ? "7 Days Premium"
                                                            : "Premium Coupon"}
                                                    </Text>

                                                    <Text className="text-xs text-muted-foreground">
                                                        {coupon.expiresAt
                                                            ? `Expires ${coupon.expiresAt
                                                                .toDate()
                                                                .toLocaleDateString()}`
                                                            : "No expiration"}
                                                    </Text>
                                                </VStack>

                                                <View
                                                    className={`rounded-full px-3 py-1 ${coupon.status === "active"
                                                        ? "bg-primary/10"
                                                        : "bg-background"
                                                        }`}
                                                >
                                                    <Text
                                                        className={`text-xs font-semibold ${coupon.status === "active"
                                                            ? "text-primary"
                                                            : "text-muted-foreground"
                                                            }`}
                                                    >
                                                        {coupon.status === "active"
                                                            ? "Active"
                                                            : "Used"}
                                                    </Text>
                                                </View>
                                            </HStack>
                                        </View>
                                    ))}
                                </VStack>
                            )}
                        </VStack>
                    )}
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
                                Generate a reward to increase your reward
                                count. More ways to earn rewards will be
                                added later.
                            </Text>
                        </VStack>
                    </HStack>
                </View>

                {showConfetti && (
                    <ConfettiCannon
                        count={120}
                        origin={{ x: -10, y: 0 }}
                        fadeOut
                        autoStart
                        onAnimationEnd={() => setShowConfetti(false)}
                    />
                )}

            </VStack>
        </AppScreen>
    );
}