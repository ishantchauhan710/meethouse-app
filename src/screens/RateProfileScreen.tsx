import { MaterialCommunityIcons } from "@expo/vector-icons";
import { memo, useCallback, useEffect, useState } from "react";
import { View } from "react-native";

import { Image } from "expo-image";
import AppScreen from "../components/ui/AppScreen";
import Pressable from "../components/ui/Pressable";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { useTheme } from "../providers/ThemeProvider";
import { profileRatingRepository } from "../repository";
import { useUserStore } from "../store/user";
import { showInfo } from "../util/toast";

/* ─────────────────────────────────────────────
   RATING CATEGORIES
───────────────────────────────────────────── */

const RATING_CATEGORIES = [
    {
        id: "attraction",
        title: "Attraction",
        subtitle: "How much did they catch your eye?",
    },
    {
        id: "communication",
        title: "Communication",
        subtitle: "How well did they communicate?",
    },
    {
        id: "personality",
        title: "Personality",
        subtitle: "Fun, interesting & genuine?",
    },
    {
        id: "vibe",
        title: "Vibe",
        subtitle: "Did you naturally click?",
    },
    {
        id: "confidence",
        title: "Confidence",
        subtitle: "Comfortable & confident, not arrogant?",
    },
    {
        id: "humour",
        title: "Humour",
        subtitle: "Did they make the conversation enjoyable?",
    },
    {
        id: "respect",
        title: "Respect",
        subtitle: "Good manners & healthy boundaries?",
    },
    {
        id: "authenticity",
        title: "Authenticity",
        subtitle: "Genuine rather than overly curated?",
    },
    {
        id: "effort",
        title: "Conversation Effort",
        subtitle: "Asked questions & responded meaningfully?",
    },
    {
        id: "reliability",
        title: "Reliability",
        subtitle: "Did they follow through on plans?",
    },
] as const;

type RatingCategoryId =
    (typeof RATING_CATEGORIES)[number]["id"];

type Ratings = Record<RatingCategoryId, number>;

/* ─────────────────────────────────────────────
   DEFAULT RATINGS
───────────────────────────────────────────── */

const DEFAULT_RATINGS: Ratings = Object.fromEntries(
    RATING_CATEGORIES.map((category) => [
        category.id,
        0,
    ]),
) as Ratings;

/**
 * Ratings work in half-star steps (0.5–5). Averages are rounded to the
 * nearest half so the displayed stars match the stored value instead of
 * rounding up to the next full star.
 */
function roundToHalf(value: number): number {
    return Math.round(value * 2) / 2;
}

/* ─────────────────────────────────────────────
   SCREEN
───────────────────────────────────────────── */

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

    const user = useUserStore((state) => state.user);

    const isMe = user?.id === profileOwnerId;

    /* ─────────────────────────────────────────────
       FETCH EXISTING RATING
    ───────────────────────────────────────────── */

    useEffect(() => {
        let mounted = true;

        async function loadRating() {
            if (!user) {
                if (mounted) {
                    setLoading(false);
                }
                return;
            }

            /*
             * Viewing your own profile:
             * show your average/profile ratings.
             */
            if (isMe) {
                setRatings({
                    attraction:
                        roundToHalf(user.criteria1Rating ?? 0),

                    communication:
                        roundToHalf(user.criteria2Rating ?? 0),

                    personality:
                        roundToHalf(user.criteria3Rating ?? 0),

                    vibe:
                        roundToHalf(user.criteria4Rating ?? 0),

                    confidence:
                        roundToHalf(user.criteria5Rating ?? 0),

                    humour:
                        roundToHalf(user.criteria6Rating ?? 0),

                    respect:
                        roundToHalf(user.criteria7Rating ?? 0),

                    authenticity:
                        roundToHalf(user.criteria8Rating ?? 0),

                    effort:
                        roundToHalf(user.criteria9Rating ?? 0),

                    reliability:
                        roundToHalf(user.criteria10Rating ?? 0),
                });

                setLoading(false);
                return;
            }

            try {
                const rating =
                    await profileRatingRepository.getProfileRating(
                        user.id,
                        profileOwnerId,
                    );

                console.log("Rating:", rating);
                console.log("Profile ID:", profileOwnerId);
                console.log("UID:", user.uid);

                if (!mounted) return;

                if (rating) {
                    setHasExistingRating(true);

                    setRatings({
                        attraction: rating.criteria1,
                        communication: rating.criteria2,
                        personality: rating.criteria3,
                        vibe: rating.criteria4,
                        confidence: rating.criteria5,
                        humour: rating.criteria6,
                        respect: rating.criteria7,
                        authenticity: rating.criteria8,
                        effort: rating.criteria9,
                        reliability: rating.criteria10,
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
    }, [profileOwnerId, user, isMe]);

    /* ─────────────────────────────────────────────
       CHANGE RATING
    ───────────────────────────────────────────── */

    const setRating = useCallback(
        (id: RatingCategoryId, value: number) => {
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

    /* ─────────────────────────────────────────────
       SUBMIT / UPDATE
    ───────────────────────────────────────────── */

    const handleSubmit = useCallback(async () => {
        if (submitting || !user) return;

        try {
            setSubmitting(true);

            await profileRatingRepository.createOrUpdateProfileRating(
                profileOwnerId,

                ratings.attraction,
                ratings.communication,
                ratings.personality,
                ratings.vibe,
                ratings.confidence,
                ratings.humour,
                ratings.respect,
                ratings.authenticity,
                ratings.effort,
                ratings.reliability,
            );

            setHasExistingRating(true);

            showInfo(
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
        user,
    ]);

    /* ─────────────────────────────────────────────
       UI
    ───────────────────────────────────────────── */

    return (
        <AppScreen
            showHeader
            showBackButton
            headerTitle={isMe ? "Personality Score" : `${displayName}'s Personality Score`}
            scrollable
            padding={false}
        >
            <VStack gap="none" className="pb-10">
                {/* HEADER */}

                <VStack
                    gap="none"
                    className="px-6 pb-3"
                >
                    {/* <Text className="text-[26px] font-bold tracking-tight">
                        {isMe
                            ? "Your Ratings"
                            : `Rate ${displayName || "this profile"}`}
                    </Text> */}
                    <View className="flex-row justify-center">
                        <Image
                            source={require("@/assets/images/app/personality_score.png")}
                            style={{
                                width: 312,
                                height: 104,
                            }}
                        />
                    </View>

                    <Text className="mt-1.5 text-sm text-muted-foreground text-center">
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
                                value={ratings[category.id]}
                                onChange={setRating}
                                categoryId={category.id}
                                primaryColor={theme.primary}
                                last={
                                    index ===
                                    RATING_CATEGORIES.length - 1
                                }
                                disabled={isMe}
                            />
                        ),
                    )}
                </VStack>

                {/* FOOTER */}

                {!isMe && (
                    <VStack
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
                    </VStack>
                )}
            </VStack>
        </AppScreen>
    );
}

/* ─────────────────────────────────────────────
   MEMOIZED RATING ROW
───────────────────────────────────────────── */

// Half-star split point: each star cell is w-7 (28pt) wide, so a tap
// left of this distance from the cell's left edge rates a half star,
// and a tap right of it rates the full star.
const STAR_HALF_WIDTH_PT = 14;

// One rating criterion row: label on the left, 5 tappable stars on the
// right. Stars work in half-star steps (see STAR_HALF_WIDTH_PT), and
// the icon shows full, half, or outline from the current value.
const RatingRow = memo(function RatingRow({
    title,
    subtitle,
    value,
    onChange,
    categoryId,
    primaryColor,
    last,
    disabled,
}: {
    title: string;
    subtitle: string;
    value?: number;
    onChange: (
        id: RatingCategoryId,
        value: number,
    ) => void;
    categoryId: RatingCategoryId;
    primaryColor: string;
    last?: boolean;
    disabled?: boolean;
}) {
    return (
        <View
            className={`flex-row items-center px-4 py-3.5 border-t border-border`}
        >
            {/* LEFT — TITLE + DESCRIPTION */}

            <VStack
                gap="none"
                className="flex-1 pr-3"
            >
                <Text className="text-base font-semibold">
                    {title}
                </Text>

                <Text className="mt-0.5 text-xs leading-4 text-muted-foreground">
                    {subtitle}
                </Text>
            </VStack>

            {/* RIGHT — 5 STARS, HALF-STAR STEPS */}

            <HStack gap="none" align="center">
                {[1, 2, 3, 4, 5].map((star) => {
                    const filled =
                        value !== undefined && star <= value;
                    const halfFilled =
                        !filled &&
                        value !== undefined &&
                        star - 0.5 <= value;

                    return (
                        <Pressable
                            key={star}
                            disabled={disabled}
                            onPress={(event) => {
                                // Left half of the star rates a half
                                // star, right half rates the full star.
                                const isLeftHalf =
                                    event.nativeEvent.locationX < STAR_HALF_WIDTH_PT;

                                onChange(
                                    categoryId,
                                    isLeftHalf ? star - 0.5 : star,
                                );
                            }}
                            className="h-8 w-7 items-center justify-center"
                        >
                            <MaterialCommunityIcons
                                name={
                                    filled
                                        ? "star"
                                        : halfFilled
                                            ? "star-half-full"
                                            : "star-outline"
                                }
                                size={18}
                                color={
                                    filled || halfFilled
                                        ? "#FACC15"
                                        : "#D1D5DB"
                                }
                            />
                        </Pressable>
                    );
                })}
            </HStack>
        </View>
    );
});