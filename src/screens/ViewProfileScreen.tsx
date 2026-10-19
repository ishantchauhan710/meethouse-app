import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";

import { User } from "@/src/types/db";

import { router } from "@/src/util/router";
import { ScrollView } from "react-native-gesture-handler";
import { MEETUP_FREQUENCY_OPTIONS } from "../components/sheets/MeetupFrequencyBottomSheet";
import { RELIGIOUS_BELIEF_OPTIONS } from "../components/sheets/ReligiousBeliefs";
import { ZODIAC_OPTIONS } from "../components/sheets/ZodiacPickerBottomSheet";
import AppScreen from "../components/ui/AppScreen";
import Chip from "../components/ui/Chip";
import { AppImage } from "../components/ui/Image";
import Pressable from "../components/ui/Pressable";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { useImagePreview } from "../providers/ImageViewProvider";
import { useTheme } from "../providers/ThemeProvider";
import { chatRequestRepository } from "../repository";
import { getUser } from "../repository/user";
import { showInfo } from "../util/toast";

interface ViewProfileScreenProps {
    id: string;
}

export default function ViewProfileScreen({
    id,
}: ViewProfileScreenProps) {
    const [user, setUser] = useState<User | null>(null);
    const [userLoading, setUserLoading] = useState(true);
    const [photosLoading, setPhotosLoading] = useState(true);

    const loading = userLoading || photosLoading;

    const { openImagePreview } = useImagePreview();

    useEffect(() => {
        if (!id) return;

        let mounted = true;

        async function fetchUser() {
            try {
                setUserLoading(true);
                const shouldNotify = !(user?.anonymousBrowseMode)
                const result = await getUser(id, shouldNotify);

                if (mounted) {
                    setUser(result ?? null);
                }
            } catch (error) {
                console.error("Failed to fetch user:", error);

                if (mounted) {
                    setUser(null);
                }
            } finally {
                if (mounted) {
                    setUserLoading(false);
                }
            }
        }

        fetchUser();

        return () => {
            mounted = false;
        };
    }, [id]);

    const [validPhotos, setValidPhotos] = useState<string[]>([]);

    const photos = useMemo<string[]>(
        () =>
            [
                user?.profilePictureUrl,
                ...(user?.profilePictureUrls ?? []),
            ].filter(
                (url, index, array): url is string =>
                    !!url && array.indexOf(url) === index
            ),
        [user]
    );

    useEffect(() => {
        let cancelled = false;

        const validatePhotos = async () => {
            setPhotosLoading(true);

            if (!photos.length) {
                if (!cancelled) {
                    setValidPhotos([]);
                    setPhotosLoading(false);
                }
                return;
            }

            try {
                const results = await Promise.all(
                    photos.map(async (url) => {
                        try {
                            const success = await Image.prefetch(
                                url,
                                "memory-disk"
                            );

                            return success ? url : null;
                        } catch {
                            return null;
                        }
                    })
                );

                if (!cancelled) {
                    setValidPhotos(
                        results.filter(
                            (url): url is string => url !== null
                        )
                    );
                }
            } finally {
                if (!cancelled) {
                    setPhotosLoading(false);
                }
            }
        };

        validatePhotos();

        return () => {
            cancelled = true;
        };
    }, [photos]);

    const openPhotos = (index: number) => {
        if (validPhotos.length === 0) return;

        const reorderedPhotos = [
            ...validPhotos.slice(index),
            ...validPhotos.slice(0, index),
        ];

        openImagePreview(reorderedPhotos);
    };

    const [canRate, setCanRate] = useState(false);

    useEffect(() => {
        if (!id) return;

        let mounted = true;

        async function checkChatRequest() {
            try {
                const exists = await chatRequestRepository.hasAcceptedChatRequest(id);

                if (mounted) {
                    setCanRate(exists);
                }
            } catch (error) {
                console.error(
                    "Failed to check chat request:",
                    error
                );

                if (mounted) {
                    setCanRate(false);
                }
            }
        }

        checkChatRequest();

        return () => {
            mounted = false;
        };
    }, [id]);


    if (!user) {
        return (
            <AppScreen
                showHeader
                showBackButton
                headerTitle="Profile"
                padding
                loading={loading}
                backdropBackgroundColor="rgba(255,255,255,1)"
            >
                <View className="flex-1 items-center justify-center">
                    <Ionicons
                        name="person-outline"
                        size={48}
                        className="mb-4 text-muted-foreground"
                    />

                    <Text className="text-lg font-semibold">
                        User not found
                    </Text>

                    <Text className="mt-1 text-center text-muted-foreground">
                        This profile may no longer be available.
                    </Text>
                </View>
            </AppScreen>
        );
    }

    const theme = useTheme();

    return (
        <AppScreen
            showHeader
            showBackButton
            headerTitle=""
            scrollable
            padding={false}
            loading={loading}
        >
            <VStack gap="md" className="pb-12">
                {/* ═══════════════════════════════════════
                    PHOTO GALLERY
                ═══════════════════════════════════════ */}

                {(
                    <PhotoGallery
                        photos={validPhotos}
                        onPress={openPhotos}
                    />
                )}

                {/* ═══════════════════════════════════════
                    IDENTITY
                ═══════════════════════════════════════ */}

                <VStack
                    gap="xs"
                    className="px-6"
                >
                    <HStack
                        align="center"
                        className="gap-2"
                    >
                        <Text className="text-3xl font-bold tracking-tight">
                            {user.displayName}
                        </Text>

                        <Text className="text-2xl">
                            {user.age}
                        </Text>

                        {/* {user.accountVerified && (
                            <View className="ml-1 h-6 w-6 items-center justify-center rounded-full bg-verified">
                                <Ionicons
                                    name="checkmark"
                                    size={15}
                                    color="white"
                                />
                            </View>
                        )} */}
                    </HStack>

                    {/* Occupation */}

                    <View className="flex-row items-center">
                        {!!user.occupation && (
                            <HStack
                                align="center"
                                className="gap-2"
                            >
                                <Ionicons
                                    name="briefcase-outline"
                                    size={17}
                                    className="text-muted-foreground"
                                />

                                <Text className="text-[15px] text-muted-foreground">
                                    {String(user.occupation)}
                                </Text>
                            </HStack>
                        )}


                        {/* Vibe */}
                        <Pressable
                            onPress={() => {
                                if (!canRate) {
                                    showInfo("Connect to give personal score.");
                                    return;
                                }


                                router.push(
                                    `/rate-profile/${user.id}?displayName=${user.displayName}`
                                );
                            }}
                            className="ml-auto flex-row items-center gap-1 rounded-full border border-border bg-card px-3 py-2 active:opacity-70"
                        >
                            <Text className="text-lg">😎</Text>

                            <Text className="text-sm font-semibold">
                                {user.rating}
                            </Text>
                        </Pressable>
                    </View>

                    {/* Verification */}

                    {/* {user.accountVerified && (
                        <View className="self-start rounded-full bg-verified/10 px-3 py-1.5">
                            <HStack
                                align="center"
                                className="gap-1.5"
                            >
                                <Ionicons
                                    name="shield-checkmark"
                                    size={14}
                                    className="text-verified"
                                />

                                <Text className="text-xs font-semibold text-verified">
                                    Verified profile
                                </Text>
                            </HStack>
                        </View>
                    )} */}

                    {/* Bio */}

                    {!!user.bio && (
                        <View className="px-6 py-2 bg-violet-50 rounded-xl">
                            <Text className="text-base leading-7">
                                {user.bio}
                            </Text>
                        </View>
                    )}
                </VStack>

                {/* ═══════════════════════════════════════
                    ABOUT
                ═══════════════════════════════════════ */}

                {(user.gender ||
                    user.occupation ||
                    user.religiousBelief ||
                    user.zodiac ||
                    user.meetupFrequency) && (
                        <ProfileSection
                            title="About"
                            description="Write about yourself"
                            icon="person-outline"
                            color={theme.primary}
                        >
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{
                                    gap: 8,
                                    alignItems: "flex-start",
                                }}
                            >
                                {!!user.gender && (
                                    <View className="self-start overflow-hidden rounded-sm border border-border bg-card">
                                        <InfoRow
                                            icon="person-outline"
                                            label="Gender"
                                            value={String(user.gender)}
                            color={theme.primary}
                                        />
                                    </View>
                                )}

                                {!!user.occupation && (
                                    <View className="self-start overflow-hidden rounded-sm border border-border bg-card">
                                        <InfoRow
                                            icon="briefcase-outline"
                                            label="Occupation"
                                            value={String(user.occupation)}
                            color={theme.primary}
                                        />
                                    </View>
                                )}

                                {!!user.religiousBelief && (
                                    <View className="self-start overflow-hidden rounded-sm border border-border bg-card">
                                        <InfoRow
                                            icon="heart-outline"
                                            label="Religious belief"
                                            value={
                                                RELIGIOUS_BELIEF_OPTIONS.find(
                                                    (option) =>
                                                        option.id === user.religiousBelief
                                                )?.name ?? String(user.religiousBelief)
                                            }
                            color={theme.primary}
                                        />
                                    </View>
                                )}

                                {!!user.zodiac && (
                                    <View className="self-start overflow-hidden rounded-sm border border-border bg-card">
                                        <InfoRow
                                            icon="sparkles-outline"
                                            label="Zodiac"
                                            value={
                                                ZODIAC_OPTIONS.find(
                                                    (option) => option.id === user.zodiac
                                                )?.name ?? String(user.zodiac)
                                            }
                            color={theme.primary}
                                        />
                                    </View>
                                )}

                                {!!user.meetupFrequency && (
                                    <View className="self-start overflow-hidden rounded-sm border border-border bg-card">
                                        <InfoRow
                                            icon="calendar-outline"
                                            label="Meetup frequency"
                                            value={
                                                MEETUP_FREQUENCY_OPTIONS.find(
                                                    (option) =>
                                                        option.id === user.meetupFrequency
                                                )?.label ?? String(user.meetupFrequency)
                                            }
                            color={theme.primary}
                                        />
                                    </View>
                                )}

                            </ScrollView>
                        </ProfileSection>
                    )}

                {/* ═══════════════════════════════════════
                    LOOKING FOR
                ═══════════════════════════════════════ */}

                {!!user.lookingFor?.length && (
                    <ProfileSection
                        title="Looking for"
                        description="What they are hoping to find"
                        icon="search-outline"
                            color={theme.success}
                    >
                        <ChipList
                            items={user.lookingFor.map(String)}
                        />
                    </ProfileSection>
                )}

                {/* ═══════════════════════════════════════
                    INTERESTS
                ═══════════════════════════════════════ */}

                {!!user.interests?.length && (
                    <ProfileSection
                        title="Interests"
                        description="Things they enjoy"
                        icon="heart-outline"
                            color={theme.warning}
                    >
                        <ChipList
                            items={user.interests.map(String)}
                        />
                    </ProfileSection>
                )}

                {/* ═══════════════════════════════════════
                    VIBES
                ═══════════════════════════════════════ */}

                {!!user.vibes?.length && (
                    <ProfileSection
                        title="Vibes"
                        description="What they are like"
                        icon="sparkles-outline"
                            color={theme.achievementGold}
                    >
                        <ChipList items={user.vibes} />
                    </ProfileSection>
                )}

                {/* ═══════════════════════════════════════
                    LANGUAGES
                ═══════════════════════════════════════ */}

                {!!user.languages?.length && (
                    <ProfileSection
                        title="Languages"
                        icon="language-outline"
                            color={theme.danger}
                    >
                        <ChipList items={user.languages} />
                    </ProfileSection>
                )}

                {/* ═══════════════════════════════════════
                    PROFILE DETAILS
                ═══════════════════════════════════════ */}

                {/* <ProfileSection title="Profile details">
                    <View className="flex-row gap-3">
                        <Stat
                            icon="images-outline"
                            value={photos.length}
                            label="Photos"
                        />

                        <Stat
                            icon="heart-outline"
                            value={user.interests?.length ?? 0}
                            label="Interests"
                        />

                        <Stat
                            icon="chatbubble-ellipses-outline"
                            value={user.languages?.length ?? 0}
                            label="Languages"
                        />
                    </View>
                </ProfileSection> */}
            </VStack>
        </AppScreen>
    );
}

/* ═══════════════════════════════════════════════════
   PHOTO GALLERY
═══════════════════════════════════════════════════ */

function PhotoGallery({
    photos,
    onPress,
}: {
    photos: string[];
    onPress: (index: number) => void;
}) {
    if (photos.length === 1) {
        return (
            <Pressable
                onPress={() => onPress(0)}
                className="overflow-hidden"
            >
                <AppImage
                    source={photos[0]}
                    style={{
                        width: "100%",
                        height: 360,
                    }}
                />
            </Pressable>
        );
    }

    const remaining = photos.length - 1;

    return (
        <View className="flex-row gap-1">
            {/* Main */}

            <Pressable
                onPress={() => onPress(0)}
                className="flex-1 overflow-hidden"
            >
                <AppImage
                    source={{ uri: photos[0] }}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                    style={{
                        width: "100%",
                        height: 380,
                    }}
                />
            </Pressable>

            {/* Side photos */}

            <VStack gap="xs" className="w-[34%]">
                {photos.slice(1, 3).map((photo, index) => {
                    const actualIndex = index + 1;

                    const isLast =
                        actualIndex === 2 &&
                        remaining > 2;

                    return (
                        <Pressable
                            key={photo}
                            onPress={() => onPress(actualIndex)}
                            className="relative flex-1 overflow-hidden"
                        >
                            <Image
                                source={{ uri: photo }}
                                contentFit="cover"
                                cachePolicy="memory-disk"
                                style={{
                                    width: "100%",
                                    height: "100%",
                                }}
                            />

                            {isLast && (
                                <View className="absolute inset-0 items-center justify-center bg-black/40">
                                    <Text className="text-base font-semibold text-white">
                                        +{remaining - 2}
                                    </Text>

                                    <Text className="text-xs text-white/90">
                                        more photos
                                    </Text>
                                </View>
                            )}
                        </Pressable>
                    );
                })}
            </VStack>
        </View>
    );
}
/* ═══════════════════════════════════════════════════
   SECTION
═══════════════════════════════════════════════════ */


function ProfileSection({
    title,
    description,
    icon,
    color,
    children,
}: {
    title: string;
    description?: string;
    icon?: React.ComponentProps<typeof Ionicons>["name"];
    color?: string;
    children: React.ReactNode;
}) {
    const theme = useTheme();
    const sectionColor = color ?? theme.accent;

    return (
        <VStack gap="md" className="px-5">
            <HStack
                align="center"
                className="border-t border-border pt-3"
            >
                {icon && (
                    <View
                        className="h-11 w-11 items-center justify-center rounded-2xl"
                        style={{
                            backgroundColor: `${sectionColor}15`,
                            borderWidth: 1,
                            borderColor: `${sectionColor}30`,
                        }}
                    >
                        <Ionicons
                            name={icon}
                            size={21}
                            color={sectionColor}
                        />
                    </View>
                )}

                <VStack gap="xs" className="flex-1">
                    <Text className="text-base font-bold tracking-tight">
                        {title}
                    </Text>

                    {!!description && (
                        <Text className="text-sm leading-5 text-muted-foreground">
                            {description}
                        </Text>
                    )}
                </VStack>
            </HStack>

            <View>
                {children}
            </View>
        </VStack>
    );
}

/* ═══════════════════════════════════════════════════
   CHIPS
═══════════════════════════════════════════════════ */

function ChipList({
    items,
    color
}: {
    items: string[];
    color?: string;
}) {
    const theme = useTheme();
    const chipColor = color ?? theme.primary;

    return (
        <View className="flex-row flex-wrap gap-2">
            {items.map((item, index) => (
                <Chip
                    key={`${item}-${index}`}
                    label={item}
                    showCheck={false}
                    // className="bg-violet-50"
                />
            ))}
        </View>
    );
}

/* ═══════════════════════════════════════════════════
   INFO ROW
═══════════════════════════════════════════════════ */

function InfoRow({
    icon,
    label,
    value,
    color,
    last = false,
}: {
    icon: React.ComponentProps<typeof Ionicons>["name"];
    label: string;
    value: string;
    color?: string;
    last?: boolean;
}) {
    const theme = useTheme();
    const rowColor = color ?? theme.accent;

    return (
        <HStack
            align="center"
            className="px-1.5 py-1"
            gap="sm"
            style={{
                // backgroundColor: `${rowColor}0D`,
                borderBottomColor: theme.border,
            }}
        >
            <View className="h-10 w-10 shrink-0 items-center justify-center rounded-full"
                style={{
                    // backgroundColor: `${rowColor}18`,
                    borderWidth: 1,
                    borderColor: `${rowColor}25`,
                }}
            >
                <Ionicons
                    name={icon}
                    size={19}
                    color={rowColor}
                />
            </View>

            <VStack
                gap="none"
                className="shrink-0 pr-6"
            >
                <Text className="text-xs text-muted-foreground">
                    {label}
                </Text>

                <Text className="text-base font-medium">
                    {value}
                </Text>
            </VStack>
        </HStack>
    );
}


/* ═══════════════════════════════════════════════════
   STAT
═══════════════════════════════════════════════════ */

function Stat({
    icon,
    value,
    label,
}: {
    icon: React.ComponentProps<typeof Ionicons>["name"];
    value: number;
    label: string;
}) {
    return (
        <View className="flex-1 items-center rounded-2xl border border-border bg-card px-3 py-3.5">
            <View className="mb-2.5 h-9 w-9 items-center justify-center rounded-full bg-muted">
                <Ionicons
                    name={icon}
                    size={18}
                    className="text-primary"
                />
            </View>

            <Text className="text-xl font-bold leading-6">
                {value}
            </Text>

            <Text className="mt-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {label}
            </Text>
        </View>
    );
}
