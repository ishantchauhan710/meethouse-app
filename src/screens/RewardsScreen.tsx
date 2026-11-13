import { Ionicons } from "@expo/vector-icons";
import { getAuth } from "@react-native-firebase/auth";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Modal, View } from "react-native";
import ConfettiCannon from "react-native-confetti-cannon";
import AppScreen from "../components/ui/AppScreen";
import Button from "../components/ui/Button";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";

import { Timestamp } from "@react-native-firebase/firestore";
import * as Clipboard from "expo-clipboard";
import { Image } from "expo-image";
import { Accelerometer } from "expo-sensors";
import Pressable from "../components/ui/Pressable";
import { couponRepository, rewardRepository, userRepository } from "../repository";
import { Analytics } from "../services/analytics";
import { COUPON_COST } from "../services/db/coupon";
import { useUserStore } from "../store/user";
import { Coupon, Reward } from "../types/db";
import { formatDate } from "../util/date";
import { showInfo } from "../util/toast";

export default function RewardsScreen() {
    const [rewards, setRewards] = useState<Reward[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [isImageVisible, setIsImageVisible] = useState(false);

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

    const { user, incrementReward, decrementReward, updateUser } = useUserStore((state) => state)

    const rewardCount = user?.rewardCount || 0

    const progress = Math.min(
        rewardCount / COUPON_COST,
        1,
    );

    const remaining = Math.max(
        COUPON_COST - rewardCount,
        0,
    );
    const isEligibleToClaimReward = user?.lastRewardClaimedOn ? new Date(user.lastRewardClaimedOn.toDate()).toDateString() !== new Date().toDateString() : true

    const isUnlocked = rewardCount >= COUPON_COST;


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

            incrementReward(result.points)
            updateUser({ lastRewardClaimedOn: Timestamp.now() });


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
                if (acceleration > 1.3) {

                    if (!isImageVisible) {
                        console.log("Image modal is not visible");
                        return;
                    }

                    const now = Date.now();

                    // Prevent multiple logs from one shake
                    if (now - lastShakeTime.current > 1000) {
                        lastShakeTime.current = now;

                        await handleCreateReward()
                        await Analytics.logEvent("reward_shake");

                        console.log("📱 PHONE SHAKE DETECTED!");
                    }
                }
            });
        };

        setupShakeDetection();

        return () => {
            subscription?.remove();
        };
    }, [isImageVisible]);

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

            decrementReward(COUPON_COST);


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

    const handleCopyReferralId = async () => {
        try {
            let referralId = user?.referralId;

            if (!referralId) {
                referralId = await userRepository.generateReferralId(user!.id);
            }

            const copyMsg = `
Meet people nearby📍
Within 5 km. Say hi, chat, call 💌
Meet IRL 🤝
"Just say Hi! You never know who you'll meet" ❤️

Get guaranteed 250 points for Meethouse Premium version.

Use referral code ${referralId} & get points.

Download the app at https://play.google.com/store/apps/details?id=com.meethouse.android
            `

            await Clipboard.setStringAsync(copyMsg);
            showInfo("Referral ID copied");
        } catch (error) {
            console.error("Failed to copy referral ID:", error);
            showInfo("Failed to copy referral ID");
        }
    };


    const rewardImage = isUnlocked
        ? require("@/assets/images/app/premium_unlocked.png")
        : isEligibleToClaimReward
            ? require("@/assets/images/app/shake_reward.png")
            : require("@/assets/images/app/reward_claimed.png");


    return (
        <AppScreen
            scrollable
            showBackButton
            headerTitle="Rewards"
            shouldSwipeRefresh
            onSwipeRefresh={() => {
                loadRewards();
            }}
            refreshing={loading}
        >
            <VStack gap="lg" className="pb-10 pt-4">

                {/* Intro */}
                <VStack gap="xs" align="center">
                    <Text className="text-2xl font-bold text-foreground">
                        Earn Free Premium
                    </Text>

                    <Text className="px-8 text-center text-sm text-muted-foreground">
                        Log in daily or invite friends to increase
                        your reward count and unlock Monthly Premium for free.
                    </Text>
                </VStack>

                {/* Reward Progress */}
                <View className="rounded-[32px] bg-card px-6 pb-7">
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
                                        / {COUPON_COST}
                                    </Text>
                                </HStack>
                            </VStack>

                            <View
                                className="h-14 w-14 items-center justify-center rounded-full"
                                style={{
                                    backgroundColor: isUnlocked
                                        ? "rgba(34, 197, 94, 0.03)"
                                        : "rgba(124, 92, 255, 0.03)",
                                }}
                            >
                                {isUnlocked ? (
                                    <Ionicons
                                        name="checkmark-circle-outline"
                                        size={28}
                                        className="text-green-500"
                                    />
                                ) : (
                                    <Text className="text-2xl">💎</Text>
                                )}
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
                        {/* <Button
                            startIcon="gift-outline"
                            disabled={creating || !isEligibleToClaimReward}
                            onPress={handleCreateReward}
                        >
                            {creating
                                ? "Adding reward..."
                                : "Generate Reward"}
                        </Button> */}

                        {/* Shake */}
                        {/* Daily Reward Status */}
                        <Pressable onPress={() => setIsImageVisible(true)}>
                            <View className="rounded-2xl flex-row items-center justify-center">
                                <Image
                                    source={
                                        isUnlocked
                                            ? require("@/assets/images/app/premium_unlocked.png")
                                            : isEligibleToClaimReward
                                                ? require("@/assets/images/app/shake_reward.png")
                                                : require("@/assets/images/app/reward_claimed.png")
                                    }
                                    style={{
                                        width: "100%",
                                        aspectRatio: 1, // change based on your image's actual ratio
                                    }}
                                    contentFit="contain"
                                />
                            </View>
                        </Pressable>

                        <Modal
                            visible={isImageVisible}
                            transparent
                            animationType="fade"
                            statusBarTranslucent
                            onRequestClose={() => setIsImageVisible(false)}
                        >
                            <View className="flex-1 bg-black/80 items-center justify-center px-6">
                                {/* Close button */}
                                <Pressable
                                    onPress={() => setIsImageVisible(false)}
                                    className="absolute bottom-1/4 left-1/2 ml-4 z-10 w-10 h-10 rounded-full bg-[rgba(255,255,255,0.3)] items-center justify-center"
                                    hitSlop={10}
                                >
                                    <Ionicons name="close" size={26} color="#000" />
                                </Pressable>

                                {/* Popup image */}
                                <View className="w-full max-w-[380px] items-center justify-center">
                                    <Image
                                        source={rewardImage}
                                        style={{
                                            width: "100%",
                                            aspectRatio: 1,
                                        }}
                                        contentFit="contain"
                                    />
                                </View>
                            </View>
                        </Modal>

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
                                                            ? formatDate(reward.createdAt.toDate())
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
                                                            ? `Expires ${formatDate(coupon.expiresAt.toDate())}`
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
                                Shake and earn points every day or refer a friend to earn 250 points.
                            </Text>
                        </VStack>
                    </HStack>
                </View>

                <View className="rounded-2xl border border-border bg-card p-4">
                    <HStack align="center" gap="md">
                        <View className="h-10 w-10 items-center justify-center rounded-full bg-background">
                            <Ionicons
                                name="link-outline"
                                size={21}
                                className="text-muted-foreground"
                            />
                        </View>

                        <VStack gap="xs" className="flex-1">
                            <Text className="font-semibold text-foreground">
                                Your Referral ID
                            </Text>

                            {/* <Text
                                selectable
                                numberOfLines={1}
                                className="text-sm font-medium text-foreground"
                            >
                                {user?.id}
                            </Text> */}
                        </VStack>

                        <Pressable
                            onPress={handleCopyReferralId}
                            className="h-9 flex-row items-center gap-1.5 rounded-xl bg-background px-3"
                        >
                            <Ionicons
                                name="copy-outline"
                                size={16}
                                className="text-foreground"
                            />

                            <Text className="text-xs font-semibold text-foreground">
                                Copy
                            </Text>
                        </Pressable>
                    </HStack>
                </View>

                {
                    showConfetti && (
                        <ConfettiCannon
                            count={220}
                            explosionSpeed={200}
                            fallSpeed={1800}
                            origin={{ x: -10, y: 0 }}
                            fadeOut
                            autoStart
                            onAnimationEnd={() => setShowConfetti(false)}
                        />
                    )
                }

                {/* <Pressable onPress={() => setShowConfetti(true)}>
                    <Ionicons name="chevron-up" size={24} />
                    <Text>Show Confetti</Text>
                </Pressable> */}

            </VStack >
        </AppScreen >
    );
}