import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";

import { User } from "@/src/types/db";

import AppScreen from "../components/ui/AppScreen";
import Chip from "../components/ui/Chip";
import Pressable from "../components/ui/Pressable";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { useImagePreview } from "../providers/ImageViewProvider";
import { getUser } from "../repository/user";

interface ViewProfileScreenProps {
    id: string;
}

export default function ViewProfileScreen({
    id,
}: ViewProfileScreenProps) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const { openImagePreview } = useImagePreview();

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
                console.error("Failed to fetch user:", error);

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

    const photos = useMemo(
        () =>
            [
                user?.profilePictureUrl,
                ...(user?.profilePictureUrls ?? []),
            ].filter(
                (url, index, array) =>
                    !!url && array.indexOf(url) === index
            ),
        [user]
    );

    const openPhotos = (index: number) => {
        if (!photos.length) return;

        // Provider currently starts at imageIndex 0.
        // Pass reordered photos so the tapped image opens first.
        openImagePreview([
            ...photos.slice(index),
            ...photos.slice(0, index),
        ]);
    };

    if (!user) {
        return (
            <AppScreen
                showHeader
                showBackButton
                headerTitle="Profile"
                padding
                loading={loading}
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

    return (
        <AppScreen
            showHeader
            showBackButton
            headerTitle=""
            scrollable
            padding={false}
            loading={loading}
        >
            <VStack gap="none" className="pb-12">
                {/* ═══════════════════════════════════════
                    PHOTO GALLERY
                ═══════════════════════════════════════ */}

                {photos.length > 0 && (
                    <PhotoGallery
                        photos={photos}
                        onPress={openPhotos}
                    />
                )}

                {/* ═══════════════════════════════════════
                    IDENTITY
                ═══════════════════════════════════════ */}

                <VStack
                    gap="sm"
                    className="px-6 pt-6"
                >
                    <HStack
                        align="center"
                        className="gap-2"
                    >
                        <Text className="text-[30px] font-bold tracking-tight">
                            {user.displayName}
                        </Text>

                        <Text className="text-[30px]">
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
                        <Text className="pt-3 text-[16px] leading-7">
                            {user.bio}
                        </Text>
                    )}
                </VStack>

                {/* ═══════════════════════════════════════
                    ABOUT
                ═══════════════════════════════════════ */}

                {(user.gender ||
                    user.occupation ||
                    user.religiousBelief ||
                    user.zodiac) && (
                    <ProfileSection title="About">
                        <View className="overflow-hidden rounded-2xl border border-border bg-card">
                            {!!user.gender && (
                                <InfoRow
                                    icon="person-outline"
                                    label="Gender"
                                    value={String(user.gender)}
                                />
                            )}

                            {!!user.occupation && (
                                <InfoRow
                                    icon="briefcase-outline"
                                    label="Occupation"
                                    value={String(user.occupation)}
                                />
                            )}

                            {!!user.religiousBelief && (
                                <InfoRow
                                    icon="heart-outline"
                                    label="Religious belief"
                                    value={String(
                                        user.religiousBelief
                                    )}
                                />
                            )}

                            {!!user.zodiac && (
                                <InfoRow
                                    icon="sparkles-outline"
                                    label="Zodiac"
                                    value={String(user.zodiac)}
                                    last
                                />
                            )}
                        </View>
                    </ProfileSection>
                )}

                {/* ═══════════════════════════════════════
                    LOOKING FOR
                ═══════════════════════════════════════ */}

                {!!user.lookingFor?.length && (
                    <ProfileSection
                        title="Looking for"
                        description="What they are hoping to find"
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
                    >
                        <ChipList items={user.vibes} />
                    </ProfileSection>
                )}

                {/* ═══════════════════════════════════════
                    LANGUAGES
                ═══════════════════════════════════════ */}

                {!!user.languages?.length && (
                    <ProfileSection title="Languages">
                        <ChipList items={user.languages} />
                    </ProfileSection>
                )}

                {/* ═══════════════════════════════════════
                    SOCIAL STYLE
                ═══════════════════════════════════════ */}

                {!!user.meetupFrequency && (
                    <ProfileSection title="Social style">
                        <View className="rounded-2xl border border-border bg-card p-4">
                            <HStack
                                align="center"
                                className="gap-3"
                            >
                                <View className="h-11 w-11 items-center justify-center rounded-full bg-primary/10">
                                    <Ionicons
                                        name="people-outline"
                                        size={21}
                                        className="text-primary"
                                    />
                                </View>

                                <VStack gap="none" className="flex-1">
                                    <Text className="text-xs text-muted-foreground">
                                        Meetup frequency
                                    </Text>

                                    <Text className="mt-1 text-[15px] font-semibold">
                                        {user.meetupFrequency}
                                    </Text>
                                </VStack>
                            </HStack>
                        </View>
                    </ProfileSection>
                )}

                {/* ═══════════════════════════════════════
                    PROFILE DETAILS
                ═══════════════════════════════════════ */}

                <ProfileSection title="Profile details">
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
                </ProfileSection>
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
                <Image
                    source={{ uri: photos[0] }}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                    style={{
                        width: "100%",
                        height: 460,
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
                <Image
                    source={{ uri: photos[0] }}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                    style={{
                        width: "100%",
                        height: 500,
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
                            onPress={() =>
                                onPress(actualIndex)
                            }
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
    children,
}: {
    title: string;
    description?: string;
    children: React.ReactNode;
}) {
    return (
        <VStack gap="sm" className="px-6 pt-9">
            <VStack gap="none">
                <Text className="text-xl font-bold tracking-tight">
                    {title}
                </Text>

                {!!description && (
                    <Text className="mt-1 text-sm text-muted-foreground">
                        {description}
                    </Text>
                )}
            </VStack>

            {children}
        </VStack>
    );
}

/* ═══════════════════════════════════════════════════
   CHIPS
═══════════════════════════════════════════════════ */

function ChipList({
    items,
}: {
    items: string[];
}) {
    return (
        <View className="flex-row flex-wrap gap-2">
            {items.map((item, index) => (
                <Chip
                    key={`${item}-${index}`}
                    label={item}
                    showCheck={false}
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
    last = false,
}: {
    icon: React.ComponentProps<typeof Ionicons>["name"];
    label: string;
    value: string;
    last?: boolean;
}) {
    return (
        <HStack
            align="center"
            className={`px-4 py-4 ${
                !last ? "border-b border-border" : ""
            }`}
        >
            <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-muted">
                <Ionicons
                    name={icon}
                    size={19}
                    className="text-foreground"
                />
            </View>

            <VStack gap="none" className="flex-1">
                <Text className="text-xs text-muted-foreground">
                    {label}
                </Text>

                <Text className="mt-1 text-[15px] font-medium">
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
        <View className="flex-1 items-center rounded-2xl border border-border bg-card px-3 py-4">
            <Ionicons
                name={icon}
                size={20}
                className="mb-2 text-primary"
            />

            <Text className="text-lg font-bold">
                {value}
            </Text>

            <Text className="mt-1 text-xs text-muted-foreground">
                {label}
            </Text>
        </View>
    );
}
