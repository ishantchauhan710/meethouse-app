import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { View } from "react-native";

import {
    GENDER_OPTIONS,
    INTEREST_OPTIONS,
    LOOKING_FOR_OPTIONS,
    OCCUPATION_OPTIONS,
} from "@/src/constants/data";
import { Gender, Interest, LookingFor, Occupation } from "@/src/types/app";
import { User } from "@/src/types/db";

import { RELIGIOUS_BELIEF_OPTIONS } from "../components/sheets/ReligiousBeliefs";
import { ZODIAC_OPTIONS } from "../components/sheets/ZodiacPickerBottomSheet";
import AppScreen from "../components/ui/AppScreen";
import Chip from "../components/ui/Chip";
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { getUser } from "../repository/user";

function Section({
    title,
    children,
}: {
    title?: string;
    children: React.ReactNode;
}) {
    return (
        <VStack gap="md" className="mt-8">
            {title && (
                <Text className="text-base font-bold uppercase tracking-wider text-muted-foreground">
                    {title}
                </Text>
            )}

            <VStack gap="md">{children}</VStack>
        </VStack>
    );
}

function Divider() {
    return <View className="h-px bg-border/50" />;
}

function getLabel<T>(
    options: readonly T[],
    value: T | undefined
) {
    if (value === undefined) return undefined;

    const item = options.find(
        (option) => option === value
    );

    return item !== undefined
        ? String(item)
        : undefined;
}

function calculateAge(
    dateOfBirth?: string,
    fallbackAge?: number
) {
    if (!dateOfBirth) return fallbackAge;

    const dob = new Date(dateOfBirth);

    if (Number.isNaN(dob.getTime())) {
        return fallbackAge;
    }

    const today = new Date();

    let age =
        today.getFullYear() -
        dob.getFullYear();

    const monthDifference =
        today.getMonth() -
        dob.getMonth();

    if (
        monthDifference < 0 ||
        (monthDifference === 0 &&
            today.getDate() < dob.getDate())
    ) {
        age--;
    }

    return age;
}

function ChipList<T>({
    items,
    options,
}: {
    items: T[];
    options: readonly T[];
}) {
    if (!items.length) return null;

    return (
        <View className="flex-row flex-wrap gap-2">
            {items.map((item, index) => {
                const label = getLabel(
                    options,
                    item
                );

                if (!label) return null;

                return (
                    <Chip
                        key={`${label}-${index}`}
                        label={label}
                        showCheck={false}
                    />
                );
            })}
        </View>
    );
}

function InfoRow({
    icon,
    label,
    value,
}: {
    icon: React.ComponentProps<
        typeof MaterialCommunityIcons
    >["name"];
    label: string;
    value?: string;
}) {
    if (!value) return null;

    return (
        <View className="flex-row items-center gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-full border border-border bg-card">
                <MaterialCommunityIcons
                    name={icon}
                    size={19}
                />
            </View>

            <View className="flex-1">
                <Text className="text-xs text-muted-foreground">
                    {label}
                </Text>

                <Text className="mt-0.5 text-[15px] font-medium text-foreground">
                    {value}
                </Text>
            </View>
        </View>
    );
}


interface ViewProfileScreenProps {
    id: string
}

export default function ViewProfileScreen({ id }: ViewProfileScreenProps) {

    const [user, setUser] = useState<User | null>(
        null
    );

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;

        let mounted = true;

        async function fetchUser() {
            try {
                setLoading(true);

                const result = await getUser(id);

                if (mounted) {
                    setUser(result ?? null);
                }
            } catch (error) {
                console.error(
                    "Failed to fetch user:",
                    error
                );

                if (mounted) {
                    setUser(null);
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        }

        fetchUser();

        return () => {
            mounted = false;
        };
    }, [id]);

    if (loading) {
        return (
            <AppScreen
                showHeader
                showBackButton
                headerTitle="Profile"
                padding
            >
                <View className="flex-1 items-center justify-center">
                    <Text className="text-muted-foreground">
                        Loading profile…
                    </Text>
                </View>
            </AppScreen>
        );
    }

    if (!user) {
        return (
            <AppScreen
                showHeader
                showBackButton
                headerTitle="Profile"
                padding
            >
                <View className="flex-1 items-center justify-center">
                    <Text className="text-muted-foreground">
                        User not found
                    </Text>
                </View>
            </AppScreen>
        );
    }

    const age = calculateAge(
        user.dateOfBirth,
        user.age
    );

    const gender = getLabel<Gender>(
        GENDER_OPTIONS,
        user.gender
    );

    const occupation = getLabel<Occupation>(
        OCCUPATION_OPTIONS,
        user.occupation
    );

    const zodiac = ZODIAC_OPTIONS.find(
        (item) => item.id === user.zodiac
    );

    const religiousBelief = RELIGIOUS_BELIEF_OPTIONS.find(
        (item) => item.id === user.religiousBelief
    );

    return (
        <AppScreen
            showHeader
            showBackButton
            scrollable
            padding
            headerTitle="Profile"
        >
            <VStack
                gap="none"
                className="pb-12"
            >
                {/* Profile header */}
                <View className="items-center pt-4">
                    <View className="h-32 w-32 overflow-hidden rounded-full border border-border bg-muted">
                        <Image
                            source={
                                user.profilePictureUrl
                                    ? {
                                        uri: user.profilePictureUrl,
                                    }
                                    : require("@/assets/images/avatar-placeholder.png")
                            }
                            contentFit="cover"
                            style={{
                                width: "100%",
                                height: "100%",
                            }}
                        />
                    </View>

                    <Text className="mt-5 text-2xl font-bold text-foreground">
                        {user.displayName}

                        {age !== undefined && (
                            <Text className="font-normal text-muted-foreground">
                                {" "}
                                {age}
                            </Text>
                        )}
                    </Text>

                    {occupation && (
                        <View className="mt-2 flex-row items-center gap-1.5">
                            <MaterialCommunityIcons
                                name="briefcase-outline"
                                size={15}
                            />

                            <Text className="text-sm text-muted-foreground">
                                {occupation}
                            </Text>
                        </View>
                    )}
                </View>

                {/* About */}
                {user.bio && (
                    <Section title="About">
                        <Text className="text-[15px] leading-6 text-foreground">
                            {user.bio}
                        </Text>
                    </Section>
                )}

                {/* Details */}
                {/* Details */}
                {(gender ||
                    occupation ||
                    zodiac ||
                    religiousBelief) && (
                        <Section title="Details">
                            <VStack gap="md">
                                <InfoRow
                                    icon="account-outline"
                                    label="Gender"
                                    value={gender}
                                />

                                {gender && occupation && <Divider />}

                                <InfoRow
                                    icon="briefcase-outline"
                                    label="Occupation"
                                    value={occupation}
                                />

                                {(gender || occupation) && zodiac && (
                                    <Divider />
                                )}

                                <InfoRow
                                    icon="zodiac-aries"
                                    label="Zodiac sign"
                                    value={zodiac?.name}
                                />

                                {(gender ||
                                    occupation ||
                                    zodiac) &&
                                    religiousBelief && (
                                        <Divider />
                                    )}

                                <InfoRow
                                    icon="hands-pray"
                                    label="Religious beliefs"
                                    value={religiousBelief?.name}
                                />
                            </VStack>
                        </Section>
                    )}

                {/* Interests */}
                {user.interests?.length > 0 && (
                    <Section title="Interests">
                        <VStack gap="sm">
                            <Text className="text-[15px] font-semibold text-foreground">
                                What they're into
                            </Text>

                            <ChipList<Interest>
                                items={user.interests}
                                options={INTEREST_OPTIONS}
                            />
                        </VStack>
                    </Section>
                )}

                {/* Looking for */}
                {user.lookingFor?.length > 0 && (
                    <Section title="Looking for">
                        <VStack gap="sm">
                            <Text className="text-[15px] font-semibold text-foreground">
                                What they're looking for
                            </Text>

                            <ChipList<LookingFor>
                                items={user.lookingFor}
                                options={LOOKING_FOR_OPTIONS}
                            />
                        </VStack>
                    </Section>
                )}
            </VStack>
        </AppScreen>
    );
}