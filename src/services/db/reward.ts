import { getApp } from "@react-native-firebase/app";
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
import {
    getFunctions,
    httpsCallable,
} from "@react-native-firebase/functions";

import { Reward, RewardType } from "../../types/db";

const db = getFirestore();
const functions = getFunctions(getApp(), "asia-south2");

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

function toReward(data: RewardResponse): Reward {
    return {
        ...data,
        createdAt: Timestamp.fromDate(new Date(data.createdAt)),
    };
}

export async function createReward(
    userId: string,
    type: RewardType,
    title: string,
    description: string,
): Promise<Reward> {
    const currentUser = getAuth().currentUser;

    if (!currentUser) {
        throw new Error("User is not authenticated.");
    }

    if (currentUser.uid !== userId) {
        throw new Error("Unauthorized.");
    }

    const callable = httpsCallable<
        { type: RewardType; title: string; description: string },
        RewardResponse
    >(functions, "claimDailyReward");

    const result = await callable({ type, title, description });

    return toReward(result.data);
}

export async function getRewards(
    userId: string,
): Promise<Reward[]> {
    if (!userId) {
        return [];
    }

    const currentUser = getAuth().currentUser;

    if (!currentUser) {
        throw new Error("User is not authenticated.");
    }

    if (currentUser.uid !== userId) {
        throw new Error("Unauthorized.");
    }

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

export async function giveReferralPoints(
    referralId: string,
): Promise<Reward[] | null> {
    if (!referralId) return null;

    const loggedInUser = getAuth().currentUser;
    if (!loggedInUser) return null;

    const callable = httpsCallable<
        { referralId: string },
        { rewards: RewardResponse[] | null }
    >(functions, "grantReferralReward");

    const result = await callable({ referralId });

    if (!result.data.rewards) {
        return null;
    }

    return result.data.rewards.map(toReward);
}
