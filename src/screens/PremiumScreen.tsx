import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { View } from "react-native";

import { router } from "expo-router";
import { ScrollView } from "react-native-gesture-handler";
import Pressable from "../components/ui/Pressable";
import Text from "../components/ui/Text";

type Plan = "weekly" | "monthly" | "yearly";

export default function PremiumScreen() {
    const [selectedPlan, setSelectedPlan] = useState<Plan>("monthly");

    const benefits = [
        {
            icon: "infinity",
            text: "Unlimited messages to anyone",
        },
        {
            icon: "eye-outline",
            text: "See who viewed your profile",
        },
        {
            icon: "message-plus-outline",
            text: "Send custom invitations",
        },
        {
            icon: "map-marker-star-outline",
            text: "Stand out with an enhanced map marker",
        },
    ];

    const plans = [
        {
            id: "quarterly" as const,
            title: "3 Months",
            price: "₹1,166",
            subtitle: "per month",
            total: "₹3,499 billed every 3 months",
            badge: "BEST VALUE",
            discount: "70% OFF",
        },
        {
            id: "monthly" as const,
            title: "Monthly Plan",
            price: "₹1,699",
            subtitle: "per month",
            badge: "56% OFF",
            discount: "56% OFF",
        },
        {
            id: "weekly" as const,
            title: "Weekly Plan",
            price: "₹899",
            subtitle: "per week",
        },
    ].reverse();

    return (
        <View className="flex-1 bg-[#101014] px-6 py-10">
            {/* Close */}
            <View className="mb-2 flex-row justify-end">
                <Pressable className="h-10 w-10 items-center justify-center rounded-full bg-white/10" onPress={() => {
                    router.back();
                }}>
                    <MaterialCommunityIcons
                        name="close"
                        size={20}
                        color="#FFFFFF"
                    />
                </Pressable>
            </View>

            {/* Crown */}
            <View className="items-center">
                <View className="h-28 w-28 items-center justify-center">
                    <MaterialCommunityIcons
                        name="crown"
                        size={96}
                        color="#FF3B7F"
                    />
                </View>

                <Text className="mt-1 text-center text-3xl font-bold leading-9 text-white">
                    Get Unlimited Access of
                </Text>

                <Text className="text-center text-3xl font-bold leading-9 text-[#FF3B7F]">
                    Premium Features
                </Text>
            </View>

            {/* Benefits */}
            <View className="mt-6 gap-3">
                {benefits.map((benefit) => (
                    <View
                        key={benefit.text}
                        className="flex-row items-center px-4 mx-auto"
                    >
                        <MaterialCommunityIcons
                            name={benefit.icon as any}
                            size={18}
                            color="#FFFFFF"
                        />

                        <Text className="ml-3 text-base text-white/80">
                            {benefit.text}
                        </Text>
                    </View>
                ))}
            </View>

            {/* Plans */}
            <View className="mt-7">
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerClassName="gap-3"
                >
                    {plans.map((plan) => {
                        const selected = selectedPlan === plan.id;

                        return (
                            <Pressable
                                key={plan.id}
                                onPress={() => setSelectedPlan(plan.id)}
                                className={`w-40 rounded-2xl px-4 py-4 ${selected
                                    ? "bg-[#FF3B7F]"
                                    : "bg-white/[0.06]"
                                    }`}
                            >
                                <View className="flex-row items-center justify-between">
                                    <Text
                                        className={`text-xs font-medium ${selected
                                            ? "text-white"
                                            : "text-white/50"
                                            }`}
                                    >
                                        {plan.title}
                                    </Text>

                                    {selected && (
                                        <MaterialCommunityIcons
                                            name="check-circle"
                                            size={18}
                                            color="#FFFFFF"
                                        />
                                    )}
                                </View>

                                <Text className="mt-2 text-2xl font-bold text-white">
                                    {plan.price}
                                </Text>

                                <Text
                                    className={`text-xs ${selected
                                        ? "text-white/75"
                                        : "text-white/35"
                                        }`}
                                >
                                    {plan.subtitle}
                                </Text>

                                {plan.badge && (
                                    <View
                                        className={`mt-2 self-start rounded-full px-2 py-1 ${selected
                                            ? "bg-white/20"
                                            : "bg-[#FF3B7F]/15"
                                            }`}
                                    >
                                        <Text
                                            className={`text-[8px] font-bold ${selected
                                                ? "text-white"
                                                : "text-[#FF3B7F]"
                                                }`}
                                        >
                                            {plan.badge}
                                        </Text>
                                    </View>
                                )}
                            </Pressable>
                        );
                    })}
                </ScrollView>
            </View>

            {/* Trial */}
            <View className="mt-4 flex-row items-center justify-center">
                <MaterialCommunityIcons
                    name="gift-outline"
                    size={16}
                    color="#FF3B7F"
                />

                <Text className="ml-2 text-xs text-white/70">
                    3 days free trial
                </Text>
            </View>

            {/* CTA */}
            <Pressable className="mt-5 h-14 items-center justify-center rounded-full bg-white">
                <Text className="text-base font-bold text-[#18181B]">
                    Continue with{" "}
                    {plans.find((p) => p.id === selectedPlan)?.title}
                </Text>
            </Pressable>

            <Text className="mt-3 text-center text-xs text-white/40">
                No commitment. Cancel anytime.
            </Text>

            {/* Footer */}
            <View className="mt-5 flex-row items-center justify-center gap-5">
                <Text className="text-xs text-white/35">
                    Terms of Use
                </Text>

                <View className="h-1 w-1 rounded-full bg-white/20" />

                <Text className="text-xs text-white/35">
                    Restore Purchase
                </Text>

                <View className="h-1 w-1 rounded-full bg-white/20" />

                <Text className="text-xs text-white/35">
                    Privacy Policy
                </Text>
            </View>
        </View>
    );
}