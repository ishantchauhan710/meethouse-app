import {
    memo,
    useCallback,
    useEffect,
    useState,
} from "react";
import { View } from "react-native";

import AppScreen from "../components/ui/AppScreen";
import Pressable from "../components/ui/Pressable";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { useTheme } from "../providers/ThemeProvider";
import { profileRatingRepository } from "../repository";
import { useUserStore } from "../store/user";

const RATING_VALUES = [
    { value: 1, label: "Not great" },
    { value: 2, label: "Could be better" },
    { value: 3, label: "Good" },
    { value: 4, label: "Great" },
    { value: 5, label: "Amazing" },
] as const;

const RATING_CATEGORIES = [
    {
        id: "attraction",
        title: "Attraction",
        subtitle: "How much did they catch your eye?",
    },
    {
        id: "vibe",
        title: "Vibe",
        subtitle: "Did you naturally click?",
    },
    {
        id: "personality",
        title: "Personality",
        subtitle: "Fun, interesting & genuine?",
    },
    {
        id: "conversation",
        title: "Conversation",
        subtitle: "Easy, engaging & two-sided?",
    },
    {
        id: "respect",
        title: "Respect",
        subtitle: "Good manners, boundaries & effort?",
    },
] as const;

type Ratings = Record<string, number>;

const DEFAULT_RATINGS: Ratings = Object.fromEntries(
    RATING_CATEGORIES.map((category) => [
        category.id,
        3,
    ]),
);

export default function RateProfileScreen({
    profileOwnerId,
    displayName,
}: {
    profileOwnerId: string;
    displayName: string;
}) {
    const theme = useTheme();
    const [ratings, setRatings] =
        useState<Ratings>(DEFAULT_RATINGS);

    const [hasExistingRating, setHasExistingRating] =
        useState(false);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // ─────────────────────────────────────────────
    // FETCH EXISTING RATING
    // ─────────────────────────────────────────────


    const user = useUserStore((state) => state.user);
    const isMe = user?.id === profileOwnerId;

    useEffect(() => {
        let mounted = true;

        async function loadRating() {

            if (isMe) {
                setRatings({
                    attraction: Math.ceil(user.criteria1Rating) || 0,
                    vibe: Math.ceil(user.criteria2Rating) || 0,
                    personality:
                        Math.ceil(user.criteria3Rating) || 0,
                    conversation:
                        Math.ceil(user.criteria4Rating) || 0,
                    respect: Math.ceil(user.criteria5Rating) || 0,
                })
                return
            }

            try {
                const rating = await profileRatingRepository.getProfileRating(
                    user!.id,
                    profileOwnerId,
                );

                console.log("Rating:", rating);
                console.log("ID:", profileOwnerId);
                console.log("UID:", user!.uid);

                if (!mounted) return;

                if (rating) {
                    setHasExistingRating(true);

                    setRatings({
                        attraction: rating.criteria1,
                        vibe: rating.criteria2,
                        personality:
                            rating.criteria3,
                        conversation:
                            rating.criteria4,
                        respect: rating.criteria5,
                    });
                }
            } catch (error) {
                console.error(
                    "Failed to load profile rating:",
                    error,
                );
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        }

        loadRating();

        return () => {
            mounted = false;
        };
    }, [profileOwnerId]);

    // ─────────────────────────────────────────────
    // CHANGE RATING
    // ─────────────────────────────────────────────

    const setRating = useCallback(
        (id: string, value: number) => {
            setRatings((current) => {
                if (current[id] === value) {
                    return current;
                }

                return {
                    ...current,
                    [id]: value,
                };
            });
        },
        [],
    );

    // ─────────────────────────────────────────────
    // SUBMIT / UPDATE
    // ─────────────────────────────────────────────

    const handleSubmit = useCallback(async () => {
        if (submitting) return;

        try {
            setSubmitting(true);

            await profileRatingRepository.createOrUpdateProfileRating(
                profileOwnerId,
                ratings.attraction,
                ratings.vibe,
                ratings.personality,
                ratings.conversation,
                ratings.respect,
            );

            setHasExistingRating(true);

            console.log(
                hasExistingRating
                    ? "Profile rating updated."
                    : "Profile rating submitted.",
            );
        } catch (error) {
            console.error(
                "Failed to submit profile rating:",
                error,
            );
        } finally {
            setSubmitting(false);
        }
    }, [
        profileOwnerId,
        ratings,
        submitting,
        hasExistingRating,
    ]);

    return (
        <AppScreen
            showHeader
            showBackButton
            headerTitle={isMe ? "Ratings" : "Rate profile"}
            scrollable
            padding={false}
        >
            <VStack gap="none" className="pb-10">
                {/* HEADER */}

                <VStack
                    gap="none"
                    className="px-6 pt-6 pb-3"
                >
                    <Text className="text-[26px] font-bold tracking-tight">
                        {isMe ? "Your Ratings" : `Rate ${displayName || " this profile"}`}
                    </Text>

                    <Text className="mt-1.5 text-sm text-muted-foreground">
                        {isMe
                            ? "What others have said about you."
                            : "How was your experience with them?"}
                    </Text>
                </VStack>

                {/* RATING LIST */}

                <VStack gap="none" className="px-4">
                    {RATING_CATEGORIES.map(
                        (category, index) => (
                            <RatingRow
                                key={category.id}
                                title={category.title}
                                subtitle={category.subtitle}
                                value={
                                    ratings[category.id]
                                }
                                onChange={setRating}
                                categoryId={category.id}
                                primaryColor={
                                    theme.primary
                                }
                                last={
                                    index ===
                                    RATING_CATEGORIES.length -
                                    1
                                }
                                disabled={isMe}
                            />
                        ),
                    )}
                </VStack>

                {/* FOOTER */}

                {!isMe && <VStack
                    gap="sm"
                    className="px-6 pt-7"
                >
                    <Pressable
                        disabled={
                            loading || submitting
                        }
                        onPress={handleSubmit}
                        className="h-14 items-center justify-center rounded-2xl bg-primary active:opacity-80"
                    >
                        <Text className="text-[15px] font-semibold text-primary-foreground">
                            {submitting
                                ? "Saving..."
                                : hasExistingRating
                                    ? "Update"
                                    : "Submit"}
                        </Text>
                    </Pressable>
                </VStack>}
            </VStack>
        </AppScreen>
    );
}

/* ─────────────────────────────────────────────
   MEMOIZED RATING ROW
───────────────────────────────────────────── */

const RatingRow = memo(function RatingRow({
    title,
    subtitle,
    value,
    onChange,
    categoryId,
    primaryColor,
    last,
    disabled
}: {
    title: string;
    subtitle: string;
    value?: number;
    onChange: (id: string, value: number) => void;
    categoryId: string;
    primaryColor: string;
    last?: boolean;
    disabled?: boolean;
}) {
    const selectedRating = RATING_VALUES.find(
        (item) => item.value === value,
    );

    return (
        <View
            className={`rounded-2xl px-4 py-5 ${value !== undefined
                ? "bg-muted/50"
                : ""
                } ${!last ? "mb-2" : ""}`}
        >
            {/* TITLE + SCORE */}

            <HStack align="center">
                <VStack
                    gap="none"
                    className="flex-1"
                >
                    <Text className="text-[15px] font-semibold text-black">
                        {title}
                    </Text>

                    <Text className="mt-0.5 text-xs text-muted-foreground">
                        {subtitle}
                    </Text>
                </VStack>

                {value !== undefined && (
                    <VStack
                        gap="none"
                        align="end"
                        className="min-w-[42px]"
                    >
                        <View className="flex-row items-center">
                            <Text className="pr-1 text-xl font-bold leading-6 text-primary">
                                {value}
                            </Text>

                            <Text className="text-[10px] text-muted-foreground">
                                / 5
                            </Text>
                        </View>
                    </VStack>
                )}
            </HStack>

            {/* RATING SELECTOR */}

            <VStack
                gap="xs"
                className="pt-4"
            >
                <HStack
                    align="center"
                    justify="between"
                >
                    {RATING_VALUES.map((item) => {
                        const selected =
                            value === item.value;

                        return (
                            <Pressable
                                key={item.value}
                                onPress={() => {
                                    if (disabled) {
                                        return;
                                    }
                                    onChange(
                                        categoryId,
                                        item.value,
                                    )
                                }
                                }
                                className={`h-11 flex-1 items-center justify-center rounded-xl ${selected
                                    ? "bg-primary"
                                    : "bg-transparent active:bg-muted"
                                    }`}
                            >
                                <Text
                                    className={`text-sm font-bold ${selected
                                        ? "text-primary-foreground"
                                        : "text-black"
                                        }`}
                                >
                                    {item.value}
                                </Text>
                            </Pressable>
                        );
                    })}
                </HStack>

                {/* SELECTED LABEL */}

                {selectedRating && (
                    <Text
                        className="pt-0.5 text-center text-xs font-medium"
                        style={{
                            color: primaryColor,
                        }}
                    >
                        {selectedRating.label}
                    </Text>
                )}
            </VStack>
        </View>
    );
});