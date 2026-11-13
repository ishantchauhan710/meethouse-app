import { getAuth } from "@react-native-firebase/auth";
import {
    collection,
    getDocs,
    getFirestore,
    orderBy,
    query,
    Timestamp,
    where,
} from "@react-native-firebase/firestore";
import { httpsCallable } from "@react-native-firebase/functions";

import { Reward, RewardType } from "../../types/db";
import { requireOwner } from "./authGuard";
import { cloudFunctions } from "./functions";

const db = getFirestore();

export const REWARDS_COLLECTION = "rewards";

type RewardResponse = {
    id: string;
    userId: string;
    type: RewardType;
    title: string;
    description: string;
    points: number;
    createdAt: string;
};

// Converts the callable's JSON reward (ISO date string) into a
// Reward with a Firestore Timestamp.
function toReward(response: RewardResponse): Reward {
    return {
        ...response,
        createdAt: Timestamp.fromDate(new Date(response.createdAt)),
    };
}

// Claims a daily reward. The once-per-day check and point grant
// run in the server callable, so rewards cannot be farmed.
export async function createReward(
    userId: string,
    type: RewardType,
    title: string,
    description: string,
): Promise<Reward> {
    requireOwner(userId);

    const callable = httpsCallable<
        { type: RewardType; title: string; description: string },
        RewardResponse
    >(cloudFunctions, "claimDailyReward");

    const result = await callable({ type, title, description });

    return toReward(result.data);
}

// Lists the caller's own rewards, newest first. An empty user id
// returns an empty list instead of erroring.
export async function getRewards(
    userId: string,
): Promise<Reward[]> {
    if (!userId) {
        return [];
    }

    requireOwner(userId);

    const rewardsQuery = query(
        collection(db, REWARDS_COLLECTION),
        where("userId", "==", userId),
        orderBy("createdAt", "desc"),
    );

    const snapshot = await getDocs(rewardsQuery);

    return snapshot.docs.map(
        (document) => document.data() as Reward,
    );
}

export function getRewardPoints(type: RewardType): number {
    switch (type) {
        case "daily_login":
            return Math.floor(Math.random() * 7) + 15; // 15–21

        case "referral":
            return 250;

        default:
            return 0;
    }
}

// Grants referral rewards for a referral code. Returns null when
// there is no code, no signed-in user, or no reward to grant.
export async function giveReferralPoints(
    referralId: string,
): Promise<Reward[] | null> {
    if (!referralId) return null;

    const loggedInUser = getAuth().currentUser;
    if (!loggedInUser) return null;

    const callable = httpsCallable<
        { referralId: string },
        { rewards: RewardResponse[] | null }
    >(cloudFunctions, "grantReferralReward");

    const result = await callable({ referralId });

    if (!result.data.rewards) {
        return null;
    }

    return result.data.rewards.map(toReward);
}
