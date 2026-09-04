import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { View } from "react-native";

import {
    GENDER_OPTIONS,
    OCCUPATION_OPTIONS
} from "@/src/constants/data";
import { Gender, Occupation } from "@/src/types/app";
import { User } from "@/src/types/db";

import { RELIGIOUS_BELIEF_OPTIONS } from "../components/sheets/ReligiousBeliefs";
import { ZODIAC_OPTIONS } from "../components/sheets/ZodiacPickerBottomSheet";
import AppScreen from "../components/ui/AppScreen";
import Chip from "../components/ui/Chip";
import Pressable from "../components/ui/Pressable";
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { getUser } from "../repository/user";

function Section({
    title,
    icon,
    children,
}: {
    title?: string;
    icon?: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
    children: React.ReactNode;
}) {
    return (
        <VStack gap="md" className="mt-8">
            {title && (
                <View className="flex-row items-center gap-2">
                    {icon && (
                        <MaterialCommunityIcons
                            name={icon}
                            size={18}
                            className="text-muted-foreground"
                        />
                    )}

                    <Text className="text-base font-bold uppercase tracking-wider text-muted-foreground">
                        {title}
                    </Text>
                </View>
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

    const item = options.find((option) => option === value);

    return item !== undefined ? String(item) : undefined;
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
    options?: readonly T[];
}) {
    if (!items?.length) return null;

    return (
        <View className="flex-row flex-wrap gap-2">
            {items.map((item, index) => {
                const label = options
                    ? getLabel(options, item)
                    : String(item);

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

function Badge({
    icon,
    label,
}: {
    icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
    label: string;
}) {
    return (
        <View className="flex-row items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5">
            <MaterialCommunityIcons
                name={icon}
                size={14}
            />

            <Text className="text-xs font-medium text-foreground">
                {label}
            </Text>
        </View>
    );
}

interface ViewProfileScreenProps {
    id: string;
    hideHeader?: boolean;
}

export default function ViewProfileScreen({
    id,
    hideHeader = false,
}: ViewProfileScreenProps) {
    const [user, setUser] = useState<User | null>(null);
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

    const religiousBelief =
        RELIGIOUS_BELIEF_OPTIONS.find(
            (item) => item.id === user.religiousBelief
        );

    const hasDetails =
        gender ||
        occupation ||
        zodiac ||
        religiousBelief;

    const hasVerification =
        user.accountVerified ||
        user.emailVerified;

    function ProfileAction({
        icon,
        label,
        active = false,
    }: {
        icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
        label: string;
        active?: boolean;
    }) {
        return (
            <View className="flex-1 items-center">
                <View
                    className={`h-14 w-[78px] items-center justify-center rounded-full ${active ? "bg-pink-50" : "bg-muted"
                        }`}
                >
                    <MaterialCommunityIcons
                        name={icon}
                        size={23}
                        color={active ? "#db2777" : "#111827"}
                    />
                </View>

                <Text
                    className={`mt-2 text-xs font-medium ${active
                        ? "text-pink-600"
                        : "text-muted-foreground"
                        }`}
                >
                    {label}
                </Text>
            </View>
        );
    }

    function ProfileCard({
        title,
        subtitle,
        icon,
        action,
        children,
    }: {
        title: string;
        subtitle?: string;
        icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
        action?: string;
        children: React.ReactNode;
    }) {
        return (
            <View className="mt-4 rounded-[22px] border border-border bg-background px-4 py-4">

                {/* Card header */}
                <View className="mb-4 flex-row items-center">

                    <MaterialCommunityIcons
                        name={icon}
                        size={25}
                        color="#111827"
                    />

                    <View className="ml-3 flex-1">
                        <Text className="text-[19px] font-bold text-foreground">
                            {title}
                        </Text>

                        {subtitle && (
                            <Text className="mt-0.5 text-sm text-muted-foreground">
                                {subtitle}
                            </Text>
                        )}
                    </View>

                    {action && (
                        <View className="flex-row items-center">
                            <Text className="text-sm font-semibold text-pink-500">
                                {action}
                            </Text>

                            <MaterialCommunityIcons
                                name="chevron-right"
                                size={21}
                                color="#111827"
                            />
                        </View>
                    )}
                </View>

                {children}
            </View>
        );
    }

    function DetailItem({
        icon,
        label,
        value,
        color,
    }: {
        icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
        label: string;
        value?: string;
        color: "pink" | "blue" | "purple";
    }) {
        if (!value) return null;

        const backgrounds = {
            pink: "bg-pink-50",
            blue: "bg-blue-50",
            purple: "bg-purple-50",
        };

        const iconColors = {
            pink: "#ec4899",
            blue: "#3b82f6",
            purple: "#7c3aed",
        };

        return (
            <View className="flex-1">

                <View
                    className={`mb-2 h-11 w-11 items-center justify-center rounded-full ${backgrounds[color]}`}
                >
                    <MaterialCommunityIcons
                        name={icon}
                        size={21}
                        color={iconColors[color]}
                    />
                </View>

                <Text className="text-xs text-muted-foreground">
                    {label}
                </Text>

                <Text
                    numberOfLines={1}
                    className="mt-1 text-[15px] font-semibold text-foreground"
                >
                    {value}
                </Text>
            </View>
        );
    }

    function ProfileChip({
        label,
        icon,
        variant = 0,
    }: {
        label: string;
        icon?: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
        variant?: number;
    }) {
        const variants = [
            {
                bg: "bg-pink-50",
                text: "text-pink-600",
                icon: "#db2777",
            },
            {
                bg: "bg-blue-50",
                text: "text-blue-600",
                icon: "#2563eb",
            },
            {
                bg: "bg-purple-50",
                text: "text-purple-600",
                icon: "#7c3aed",
            },
            {
                bg: "bg-green-50",
                text: "text-green-600",
                icon: "#16a34a",
            },
        ];

        const style = variants[variant % variants.length];

        return (
            <View
                className={`flex-row items-center rounded-full px-3.5 py-2.5 ${style.bg}`}
            >
                {icon && (
                    <MaterialCommunityIcons
                        name={icon}
                        size={17}
                        color={style.icon}
                    />
                )}

                <Text
                    className={`${icon ? "ml-1.5" : ""
                        } text-sm font-medium ${style.text}`}
                >
                    {label}
                </Text>
            </View>
        );
    }

    function StatusItem({
        icon,
        label,
        value,
        description,
        variant,
    }: {
        icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
        label: string;
        value: string;
        description: string;
        variant: "pink" | "green";
    }) {
        const isPink = variant === "pink";

        return (
            <View className="flex-1 flex-row items-center">

                <View
                    className={`h-12 w-12 items-center justify-center rounded-full ${isPink ? "bg-pink-50" : "bg-green-50"
                        }`}
                >
                    <MaterialCommunityIcons
                        name={icon}
                        size={23}
                        color={isPink ? "#ec4899" : "#22c55e"}
                    />
                </View>

                <View className="ml-3 flex-1">
                    <Text className="text-xs text-muted-foreground">
                        {label}
                    </Text>

                    <Text className="mt-0.5 text-[15px] font-bold text-foreground">
                        {value}
                    </Text>

                    <Text className="mt-0.5 text-xs text-muted-foreground">
                        {description}
                    </Text>
                </View>
            </View>
        );
    }
    function getInterestIcon(
        interest: string
    ): React.ComponentProps<typeof MaterialCommunityIcons>["name"] {
        const icons: Record<
            string,
            React.ComponentProps<typeof MaterialCommunityIcons>["name"]
        > = {
            Photography: "camera-outline",
            Art: "palette-outline",
            Travel: "airplane-outline",
            Cafés: "coffee-outline",
            Music: "music-note",
            "Club Partner": "account-multiple-outline",
            Networking: "briefcase-outline",
            Concerts: "music-box-outline",
            Sports: "basketball",
            "New Friends": "account-multiple-outline",
        };

        return icons[interest] ?? "star-outline";
    }

    function getChipVariant(index: number) {
        return index % 4;
    }

    const Component = hideHeader
        ? View
        : AppScreen;

    return (
        <Component
            showHeader
            showBackButton
            scrollable
            padding
            headerTitle="Profile"
        >
            <VStack gap="none" className="pb-28">

                {/* ───────────────── Profile Header ───────────────── */}

                <View className="pt-3">
                    <View className="flex-row items-center">

                        {/* Avatar */}
                        <View className="relative">
                            <View className="h-[112px] w-[112px] overflow-hidden rounded-full border-[3px] border-pink-100 bg-muted">
                                <Image
                                    source={
                                        user.profilePictureUrl
                                            ? { uri: user.profilePictureUrl }
                                            : require("@/assets/images/avatar-placeholder.png")
                                    }
                                    contentFit="cover"
                                    style={{
                                        width: "100%",
                                        height: "100%",
                                    }}
                                />
                            </View>

                            {/* Online indicator */}
                            <View className="absolute bottom-1 right-1 h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-green-500" />
                        </View>

                        {/* Basic info */}
                        <View className="ml-4 flex-1">

                            <View className="flex-row items-center">
                                <Text className="text-[27px] font-bold tracking-tight text-foreground">
                                    {user.displayName}
                                </Text>

                                {age !== undefined && (
                                    <Text className="ml-1.5 text-[25px] font-normal text-foreground">
                                        {age}
                                    </Text>
                                )}

                                {user.accountVerified && (
                                    <MaterialCommunityIcons
                                        name="check-decagram"
                                        size={23}
                                        className="ml-2"
                                        color="#ec4899"
                                    />
                                )}
                            </View>

                            {/* Occupation */}
                            {occupation && (
                                <View className="mt-1 flex-row items-center">
                                    <MaterialCommunityIcons
                                        name="briefcase-outline"
                                        size={16}
                                        color="#6b7280"
                                    />

                                    <Text className="ml-1.5 text-[15px] text-muted-foreground">
                                        {occupation}
                                    </Text>
                                </View>
                            )}

                            {/* Location */}
                            {user.location && (
                                <View className="mt-1 flex-row items-center">
                                    <MaterialCommunityIcons
                                        name="map-marker-outline"
                                        size={16}
                                        color="#6b7280"
                                    />

                                    <Text className="ml-1 text-[15px] text-muted-foreground">
                                        {user.location}
                                    </Text>
                                </View>
                            )}

                            {/* Email verification */}
                            {user.emailVerified && (
                                <View className="mt-2.5 self-start flex-row items-center rounded-full bg-green-50 px-2.5 py-1">
                                    <MaterialCommunityIcons
                                        name="email-check-outline"
                                        size={15}
                                        color="#16a34a"
                                    />

                                    <Text className="ml-1 text-xs font-medium text-green-700">
                                        Email verified
                                    </Text>

                                    <MaterialCommunityIcons
                                        name="check-circle"
                                        size={14}
                                        color="#22c55e"
                                        className="ml-1"
                                    />
                                </View>
                            )}
                        </View>
                    </View>

                    {/* Bio */}
                    {user.bio && (
                        <Text className="mt-4 text-[15px] leading-[22px] text-muted-foreground">
                            {user.bio}
                        </Text>
                    )}
                </View>

                {/* ───────────────── Quick Actions ───────────────── */}

                <View className="mt-5 flex-row justify-between">

                    <ProfileAction
                        icon="send-outline"
                        label="Share"
                        active
                    />

                    <ProfileAction
                        icon="pencil-outline"
                        label="Edit"
                    />

                    <ProfileAction
                        icon="link-variant"
                        label="Copy Link"
                    />

                    <ProfileAction
                        icon="bookmark-outline"
                        label="Favorite"
                    />
                </View>

                {/* ───────────────── Details ───────────────── */}

                {hasDetails && (
                    <ProfileCard
                        title="Details"
                        icon="account-outline"
                        action="Edit"
                    >
                        <View className="flex-row">

                            <DetailItem
                                icon="gender-male-female"
                                label="Gender"
                                value={gender}
                                color="pink"
                            />

                            <View className="mx-2 w-px bg-border" />

                            <DetailItem
                                icon="briefcase-outline"
                                label="Occupation"
                                value={occupation}
                                color="blue"
                            />

                            {age !== undefined && (
                                <>
                                    <View className="mx-2 w-px bg-border" />

                                    <DetailItem
                                        icon="calendar-account-outline"
                                        label="Age"
                                        value={`${age} years`}
                                        color="purple"
                                    />
                                </>
                            )}
                        </View>

                        {(zodiac?.name || religiousBelief?.name) && (
                            <View className="mt-4 flex-row border-t border-border pt-4">

                                {zodiac?.name && (
                                    <View className="flex-1">
                                        <Text className="text-xs text-muted-foreground">
                                            Zodiac
                                        </Text>

                                        <Text className="mt-1 text-sm font-semibold text-foreground">
                                            {zodiac.name}
                                        </Text>
                                    </View>
                                )}

                                {religiousBelief?.name && (
                                    <View className="flex-1">
                                        <Text className="text-xs text-muted-foreground">
                                            Beliefs
                                        </Text>

                                        <Text className="mt-1 text-sm font-semibold text-foreground">
                                            {religiousBelief.name}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        )}
                    </ProfileCard>
                )}

                {/* ───────────────── Interests ───────────────── */}

                {user.interests?.length > 0 && (
                    <ProfileCard
                        title="Interests"
                        subtitle="What they're into"
                        icon="heart-outline"
                        action="Edit"
                    >
                        <View className="flex-row flex-wrap gap-2">
                            {user.interests.map((interest, index) => (
                                <ProfileChip
                                    key={`${interest}-${index}`}
                                    label={interest}
                                    icon={getInterestIcon(interest)}
                                    variant={getChipVariant(index)}
                                />
                            ))}
                        </View>
                    </ProfileCard>
                )}

                {/* ───────────────── Looking For ───────────────── */}

                {user.lookingFor?.length > 0 && (
                    <ProfileCard
                        title="Looking For"
                        subtitle="What they're looking for"
                        icon="account-multiple-outline"
                        action="Edit"
                    >
                        <View className="flex-row flex-wrap gap-2">
                            {user.lookingFor.map((item, index) => (
                                <ProfileChip
                                    key={`${item}-${index}`}
                                    label={item}
                                    icon="account-outline"
                                    variant={index % 3}
                                />
                            ))}
                        </View>
                    </ProfileCard>
                )}

                {/* ───────────────── Vibes ───────────────── */}

                {user.vibes?.length > 0 && (
                    <ProfileCard
                        title="Vibes"
                        subtitle="Their personality"
                        icon="sparkles"
                    >
                        <View className="flex-row flex-wrap gap-2">
                            {user.vibes.map((vibe, index) => (
                                <ProfileChip
                                    key={`${vibe}-${index}`}
                                    label={vibe}
                                    icon="sparkles"
                                    variant={index % 4}
                                />
                            ))}
                        </View>
                    </ProfileCard>
                )}

                {/* ───────────────── Languages ───────────────── */}

                {user.languages?.length > 0 && (
                    <ProfileCard
                        title="Languages"
                        subtitle="Languages they speak"
                        icon="translate"
                    >
                        <View className="flex-row flex-wrap gap-2">
                            {user.languages.map((language, index) => (
                                <View
                                    key={`${language}-${index}`}
                                    className="rounded-full bg-muted px-4 py-2"
                                >
                                    <Text className="text-sm font-medium text-foreground">
                                        {language}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    </ProfileCard>
                )}

                {/* ───────────────── Meetup ───────────────── */}

                {user.meetupFrequency && (
                    <ProfileCard
                        title="Meetup"
                        subtitle="How often they like to meet"
                        icon="calendar-heart"
                    >
                        <View className="flex-row items-center rounded-2xl bg-pink-50 px-4 py-3.5">
                            <View className="h-10 w-10 items-center justify-center rounded-full bg-pink-100">
                                <MaterialCommunityIcons
                                    name="calendar-sync"
                                    size={21}
                                    color="#ec4899"
                                />
                            </View>

                            <View className="ml-3 flex-1">
                                <Text className="text-xs text-muted-foreground">
                                    Meetup frequency
                                </Text>

                                <Text className="mt-0.5 text-[15px] font-semibold text-foreground">
                                    {user.meetupFrequency}
                                </Text>
                            </View>
                        </View>
                    </ProfileCard>
                )}

                {/* ───────────────── Profile Status ───────────────── */}

                {(user.profileCompleted || user.accountStatus) && (
                    <ProfileCard
                        title="Profile Status"
                        icon="shield-check-outline"
                    >
                        <View className="flex-row">

                            {user.profileCompleted && (
                                <StatusItem
                                    icon="check-circle"
                                    label="Profile"
                                    value="Complete"
                                    description="Great job!"
                                    variant="pink"
                                />
                            )}

                            {user.accountStatus && (
                                <StatusItem
                                    icon="check-circle"
                                    label="Account status"
                                    value={String(user.accountStatus)}
                                    description="Visible to others"
                                    variant="green"
                                />
                            )}
                        </View>
                    </ProfileCard>
                )}
            </VStack>

            {/* ───────────────── Bottom Actions ───────────────── */}

            <View className="absolute bottom-0 left-0 right-0 border-t border-border bg-background px-4 pb-5 pt-3">
                <View className="flex-row gap-3">

                    <Pressable
                        className="h-14 flex-1 flex-row items-center justify-center rounded-full border border-pink-200 bg-pink-50"
                    >
                        <MaterialCommunityIcons
                            name="message-outline"
                            size={23}
                            color="#db2777"
                        />

                        <Text className="ml-2 text-base font-bold text-pink-600">
                            Message
                        </Text>
                    </Pressable>

                    <Pressable
                        className="h-14 flex-1 flex-row items-center justify-center rounded-full bg-pink-500"
                    >
                        <MaterialCommunityIcons
                            name="account-plus-outline"
                            size={23}
                            color="white"
                        />

                        <Text className="ml-2 text-base font-bold text-white">
                            Connect
                        </Text>
                    </Pressable>

                </View>
            </View>
        </Component>
    );
}
