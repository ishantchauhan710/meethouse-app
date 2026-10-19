import { router } from "@/src/util/router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";

import BuyPremiumSheet from "../components/sheets/BuyPremiumSheet";
import { AppBottomSheetRef } from "../components/ui/AppBottomSheet";
import Pressable from "../components/ui/Pressable";
import { usePremiumPlans } from "../hooks/usePremiumPlans";
import { Plan } from "../services/remoteConfig";

type Benefit = {
    icon: keyof typeof MaterialCommunityIcons.glyphMap;
    title: string;
    description: string;
};

const COLORS = {
    background: "#FFFBFC",
    primary: "#EC3478",
    primaryDark: "#D92367",
    primarySoft: "#FFF0F5",
    primaryLighter: "#FFF5F8",

    text: "#17171D",
    textSecondary: "#73737C",
    textMuted: "#9A9AA3",

    border: "#ECECEF",
    white: "#FFFFFF",
};

const BENEFITS: Benefit[] = [
    {
        icon: "map-marker-radius-outline",
        title: "Expand Your Discovery",
        description: "Increase your visibility radius and discover more people around you.",
    },
    {
        icon: "infinity",
        title: "Unlimited Messages",
        description: "Send unlimited messages and connect with anyone you like.",
    },
    {
        icon: "email-outline",
        title: "Custom Invitations",
        description: "Add a personal message to your invitations and stand out.",
    },
    {
        icon: "eye-outline",
        title: "Profile Visitors",
        description: "See who has viewed your profile and discover who's interested.",
    },
    {
        icon: "airplane-marker",
        title: "Travel Mode",
        description: "Explore and connect with people before you arrive at a new destination.",
    },
];

function BenefitItem({ benefit }: { benefit: Benefit }) {
    return (
        <View className="flex-row items-center border-b border-[#EEEEF1] py-3.5">
            <View className="h-10 w-10 items-center justify-center rounded-2xl bg-[#FFF0F5]">
                <MaterialCommunityIcons
                    name={benefit.icon}
                    size={20}
                    color={COLORS.primary}
                />
            </View>

            <View className="ml-4 flex-1">
                <Text
                    className="text-base font-bold leading-5 text-[#17171D]"
                    numberOfLines={2}
                >
                    {benefit.title}
                </Text>

                <Text className="mt-1 text-sm text-[#777780]">
                    {benefit.description}
                </Text>
            </View>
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
            className={`relative gap-1 w-auto rounded-md border text-center px-7 pt-8 pb-4 ${selected
                ? "border-[#EC3478] bg-[#FFF5F8]"
                : "border-[#ECECEF] bg-white"
                }`}
        >
            {/* {selected && ( */}
            <View className="absolute mt-4 -top-4 left-0 right-0 items-center">
                <View className="rounded-b-sm bg-[#EC3478] px-2 py-1">
                    <Text className="text-xs font-bold text-white">
                        {plan.badge || "Buy Now"}
                    </Text>
                </View>
            </View>
            {/* )} */}
            {/* Check */}
            {selected && (
                <View className="absolute right-3 top-4 h-4 w-4 items-center justify-center rounded-full bg-[#EC3478]">
                    <MaterialCommunityIcons
                        name="check"
                        size={12}
                        color="#FFFFFF"
                    />
                </View>
            )}

            <Text
                className={`text-sm text-center font-bold ${selected ? "text-[#EC3478]" : "text-[#17171D]"
                    }`}
            >
                {plan.title}
            </Text>

            <Text
                className={`text-base text-center font-bold  ${selected ? "text-[#EC3478]" : "text-[#17171D]"
                    }`}
            >
                {plan.price}
            </Text>

            <Text className="text-xs text-center font-medium text-[#777780]">
                {plan.subtitle}
            </Text>

            <View
                className={`mx-auto rounded-full px-3 py-1 ${selected ? "bg-[#EC3478]" : "bg-[#FFF0F5]"
                    }`}
            >
                <Text
                    className={`text-xs font-bold ${selected ? "text-white" : "text-[#EC3478]"
                        }`}
                >
                    {plan.secondaryText}
                </Text>
            </View>
        </Pressable>
    );
}

export default function PremiumScreen() {
    const [selectedPlan, setSelectedPlan] =
        useState<string>("monthly");


    const { plans: PLANS, loading: plansLoading } = usePremiumPlans();

    const selectedPlanDetails = PLANS.find(
        (plan) => plan.id === selectedPlan
    );

    const buyPremiumSheetRef = useRef<AppBottomSheetRef>(null);

    return (
        <View className="flex-1">

            <ScrollView
                showsVerticalScrollIndicator={false}
                className="bg-[#FFFBFC]"
            >
                <View className="flex-1 bg-[#FFFBFC] px-5 pt-6 pb-16">
                    {/* Close */}
                    <View className="items-end">
                        <Pressable
                            onPress={() => router.back()}
                            className="h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm"
                        >
                            <MaterialCommunityIcons
                                name="close"
                                size={23}
                                color="#25252B"
                            />
                        </Pressable>
                    </View>

                    {/* Hero */}
                    <View className="items-center">
                        {/* Crown */}
                        <View className="mt-[-2px] h-[100px] w-[100px] items-center justify-center rounded-full bg-[#FFF0F7]">
                            <View className="h-[80px] w-[80px] items-center justify-center rounded-full bg-[#FFE4F0]">
                                <Text className="text-[48px]">👑</Text>
                            </View>
                        </View>

                        <View className="mt-6 flex-row justify-center items-center gap-1">
                            <Text className="text-center text-3xl font-bold  text-[#17171D]">
                                Upgrade to{" "}
                            </Text>

                            <Text className="text-center text-3xl font-bold  text-[#EC3478]">
                                Premium
                            </Text>
                        </View>

                        <Text className="mt-3 text-center text-sm font-medium text-[#777780]">
                            Connect more. Discover more. Experience more.
                        </Text>
                    </View>

                    {/* Benefits */}
                    <View className="mt-6">
                        {BENEFITS.map((benefit) => (
                            <View
                                className="w-full mx-auto"
                                key={benefit.title}>
                                <BenefitItem
                                    benefit={benefit}
                                />
                            </View>
                        ))}
                    </View>

                    {/* Plans */}
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerClassName="gap-3"
                        className="my-6"
                    >
                        {plansLoading ? (
                            <View className="flex-row py-1 gap-3 items-center justify-center w-screen">
                                <ActivityIndicator color={COLORS.primary} />
                            </View>
                        ) : PLANS.length > 0 ? (
                            <View className="flex-row gap-3">
                                {PLANS.map((plan) => (
                                    <View key={plan.id} className="flex-1">
                                        <PlanCard
                                            plan={plan}
                                            selected={selectedPlan === plan.id}
                                            onPress={() => setSelectedPlan(plan.id)}
                                        />
                                    </View>
                                ))}
                            </View>
                        ) : (
                            <Text className="text-center text-muted-foreground">
                                Plans are temporarily unavailable. Please try again.
                            </Text>
                        )}
                    </ScrollView>

                    {/* Trial */}
                    {/* <View className="mt-6 flex-row items-center rounded-[22px] bg-[#FFF0F5] px-5 py-5">
                    <View className="h-12 w-12 items-center justify-center rounded-full bg-white">
                        <MaterialCommunityIcons
                            name="gift-outline"
                            size={25}
                            color={COLORS.primary}
                        />
                    </View>

                    <View className="ml-4 flex-1">
                        <Text className="text-lg font-bold text-[#17171D]">
                            3 days free trial
                        </Text>

                        <Text className="mt-1 text-sm text-[#777780]">
                            Cancel anytime. No commitment.
                        </Text>
                    </View>
                </View> */}

                    {/* Security footer */}
                    <View className="mt-7 flex-row items-center">
                        <View className="h-10 w-10 items-center justify-center rounded-full bg-[#FFF0F5]">
                            <MaterialCommunityIcons
                                name="lock-outline"
                                size={20}
                                color={COLORS.primary}
                            />
                        </View>

                        <View className="ml-4 flex-1">
                            <Text className="text-base font-bold text-[#17171D]">
                                Safe. Secure. Private.
                            </Text>

                            <Text className="mt-1 text-sm text-[#777780]">
                                Your privacy and safety matter to us.
                            </Text>
                        </View>

                        <View className="h-10 w-10 items-center justify-center rounded-full bg-[#FFF0F5]">
                            <MaterialCommunityIcons
                                name="shield-check-outline"
                                size={20}
                                color={COLORS.primary}
                            />
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* CTA */}
            <View className="fixed bg-white bottom-0 left-0 right-0 z-10 px-8 py-4">
                <Pressable
                    className="py-3 flex-row items-center justify-center rounded-full bg-[#EC3478]"
                    onPress={() => {
                        // Purchase logic
                        buyPremiumSheetRef.current?.present();
                    }}
                >
                    <Text className="text-lg font-bold text-white">
                        Continue with {selectedPlanDetails?.title}
                    </Text>

                    <MaterialCommunityIcons
                        name="arrow-right"
                        size={27}
                        color="#FFFFFF"
                        style={{ marginLeft: 12 }}
                    />
                </Pressable>
            </View>

            <BuyPremiumSheet
                ref={buyPremiumSheetRef}
                onOpen={() => { }}
            />
        </View>
    );
}