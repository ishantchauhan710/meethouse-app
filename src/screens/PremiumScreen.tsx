import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";

import Pressable from "../components/ui/Pressable";

type PlanId = "weekly" | "monthly" | "quarterly";

type Plan = {
    id: PlanId;
    title: string;
    price: string;
    subtitle: string;
    total?: string;
    badge?: string;
};

type Benefit = {
    icon: keyof typeof MaterialCommunityIcons.glyphMap;
    text: string;
};

const COLORS = {
    background: "#0D0A12",
    surface: "#18131F",
    surfaceLight: "#211A29",
    border: "#2B2235",

    primary: "#E94B87",
    primaryLight: "#FF7EAB",

    champagne: "#F4D6A0",

    // Text hierarchy
    text: "#FFF9FC",
    textSecondary: "#D6CDD8",
    textMuted: "#AFA4B3",
    textDim: "#827687",

    white: "#FFFFFF",
};

const BENEFITS: Benefit[] = [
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

const PLANS: Plan[] = [
    {
        id: "weekly",
        title: "Weekly Plan",
        price: "₹899",
        subtitle: "per week",
    },
    {
        id: "monthly",
        title: "Monthly Plan",
        price: "₹1,699",
        subtitle: "per month",
        badge: "56% OFF",
    },
    {
        id: "quarterly",
        title: "3 Months",
        price: "₹1,166",
        subtitle: "per month",
        total: "₹3,499 billed every 3 months",
        badge: "BEST VALUE",
    },
];

function BenefitItem({ benefit }: { benefit: Benefit }) {
    return (
        <View className="mx-auto flex-row items-center px-4">
            <View className="h-8 w-8 items-center justify-center rounded-full bg-[#E94B87]/10">
                <MaterialCommunityIcons
                    name={benefit.icon}
                    size={17}
                    color={COLORS.primaryLight}
                />
            </View>

            <Text className="ml-3 text-[15px] font-medium text-[#D6CDD8]">
                {benefit.text}
            </Text>
        </View>
    );
}

function PlanCard({
    plan,
    selected,
    onPress,
}: {
    plan: Plan;
    selected: boolean;
    onPress: () => void;
}) {
    return (
        <Pressable
            onPress={onPress}
            className={`w-40 rounded-2xl border px-4 py-4 ${selected
                    ? "border-[#E94B87] bg-[#E94B87]/15"
                    : "border-[#2B2235] bg-[#18131F]"
                }`}
        >
            <View className="flex-row items-center justify-between">
                <Text
                    className={`text-xs font-semibold ${selected
                            ? "text-[#FF9FBC]"
                            : "text-[#B7ACBA]"
                        }`}
                >
                    {plan.title}
                </Text>

                {selected && (
                    <View className="h-5 w-5 items-center justify-center rounded-full bg-[#E94B87]">
                        <MaterialCommunityIcons
                            name="check"
                            size={13}
                            color={COLORS.white}
                        />
                    </View>
                )}
            </View>

            <Text className="mt-3 text-2xl font-bold text-[#FFF9FC]">
                {plan.price}
            </Text>

            <Text className="mt-0.5 text-xs font-medium text-[#958A9A]">
                {plan.subtitle}
            </Text>

            {plan.badge && (
                <View
                    className={`mt-3 self-start rounded-full px-2.5 py-1 ${plan.id === "quarterly"
                            ? "bg-[#F4D6A0EE]"
                            : "bg-[#E94B87EE]"
                        }`}
                >
                    <Text
                        className={`text-[8px] font-bold tracking-wide ${plan.id === "quarterly"
                                ? "text-[#F4D6A0]"
                                : "text-[#FF7EAB]"
                            }`}
                    >
                        {plan.badge}
                    </Text>
                </View>
            )}
        </Pressable>
    );
}

export default function PremiumScreen() {
    const [selectedPlan, setSelectedPlan] =
        useState<PlanId>("monthly");

    const selectedPlanDetails = PLANS.find(
        (plan) => plan.id === selectedPlan
    );

    return (
        <ScrollView showsVerticalScrollIndicator={false} className="bg-[#0D0A12]">
            <View className="flex-1 bg-[#0D0A12] px-6 py-10">
                {/* Header */}
                <View className="mb-2 flex-row justify-end">
                    <Pressable
                        className="h-10 w-10 items-center justify-center rounded-full border border-[#2B2235] bg-[#18131F]"
                        onPress={() => router.back()}
                    >
                        <MaterialCommunityIcons
                            name="close"
                            size={19}
                            color={COLORS.textMuted}
                        />
                    </Pressable>
                </View>

                {/* Hero */}
                <View className="items-center">
                    <View className="mb-2 h-24 w-24 items-center justify-center rounded-full bg-[#E94B87]/10">
                        <MaterialCommunityIcons
                            name="crown"
                            size={58}
                            color={COLORS.champagne}
                        />
                    </View>

                    <Text className="mt-2 text-center text-[30px] font-bold leading-9 text-[#FFF9FC]">
                        Unlock the
                    </Text>

                    <Text className="text-center text-[30px] font-bold leading-9 text-[#FF8FAF]">
                        Premium Experience
                    </Text>

                    <Text className="mt-2 text-center text-sm leading-5 text-[#AFA4B3]">
                        Connect more. Discover more. Experience more.
                    </Text>
                </View>

                {/* Benefits */}
                <View className="mt-6 gap-3">
                    {BENEFITS.map((benefit) => (
                        <BenefitItem
                            key={benefit.text}
                            benefit={benefit}
                        />
                    ))}
                </View>

                {/* Plans */}
                <View className="mt-7">
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerClassName="gap-3"
                    >
                        {PLANS.map((plan) => (
                            <PlanCard
                                key={plan.id}
                                plan={plan}
                                selected={selectedPlan === plan.id}
                                onPress={() => setSelectedPlan(plan.id)}
                            />
                        ))}
                    </ScrollView>
                </View>

                {/* Trial */}
                <View className="mt-5 flex-row items-center justify-center">
                    <MaterialCommunityIcons
                        name="gift-outline"
                        size={16}
                        color={COLORS.champagne}
                    />

                    <Text className="ml-2 text-xs font-semibold text-[#D8CED9]">
                        3 days free trial
                    </Text>
                </View>

                {/* CTA */}
                <Pressable className="mt-5 h-14 items-center justify-center rounded-full bg-[#E94B87]">
                    <Text className="text-base font-bold text-white">
                        Continue with {selectedPlanDetails?.title}
                    </Text>
                </Pressable>

                {/* Cancellation */}
                <Text className="mt-3 text-center text-xs text-[#827687]">
                    No commitment. Cancel anytime.
                </Text>

                {/* Footer */}
                <View className="mt-5 flex-row items-center justify-center gap-4">
                    <Text className="text-xs font-medium text-[#827687]">
                        Terms of Use
                    </Text>

                    <View className="h-1 w-1 rounded-full bg-[#3B3043]" />

                    <Text className="text-xs font-medium text-[#827687]">
                        Restore Purchase
                    </Text>

                    <View className="h-1 w-1 rounded-full bg-[#3B3043]" />

                    <Text className="text-xs font-medium text-[#827687]">
                        Privacy Policy
                    </Text>
                </View>
            </View>
        </ScrollView>
    );
}