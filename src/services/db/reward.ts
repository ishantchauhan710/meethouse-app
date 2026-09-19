import { getAuth } from "@react-native-firebase/auth";
import {
    collection,
    doc,
    getDocs,
    getFirestore,
    increment,
    orderBy,
    query,
    runTransaction,
    serverTimestamp,
    where,
} from "@react-native-firebase/firestore";

import { Reward, RewardType } from "../../types/db";
import { USERS_COLLECTION } from "./user";

const db = getFirestore();

export const REWARDS_COLLECTION = "rewards";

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

    const points = getRewardPoints(type);

    const rewardRef = doc(
        collection(db, REWARDS_COLLECTION),
    );

    const userRef = doc(
        db,
        USERS_COLLECTION,
        userId,
    );

    const reward: Reward = {
        id: rewardRef.id,
        userId,
        type,
        title,
        description,
        points,
    };

    await runTransaction(db, async (transaction) => {
        const userSnapshot = await transaction.get(userRef);

        if (!userSnapshot.exists()) {
            throw new Error("User profile not found.");
        }

        const lastRewardClaimedOn =
            userSnapshot.data()?.lastRewardClaimedOn?.toDate?.() ?? null;

        const now = new Date();

        if (lastRewardClaimedOn) {
            const lastDate = new Date(
                lastRewardClaimedOn.getFullYear(),
                lastRewardClaimedOn.getMonth(),
                lastRewardClaimedOn.getDate()
            );

            const today = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate()
            );

            if (lastDate.getTime() === today.getTime()) {
                throw new Error("Reward already claimed today.");
            }
        }

        transaction.set(rewardRef, {
            ...reward,
            createdAt: serverTimestamp(),
        });

        transaction.update(userRef, {
            rewardCount: increment(points),
            lastRewardClaimedOn: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
    });

    return reward;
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
    rewardId: string,
): Promise<Reward | null> {
    if (!rewardId) {
        console.error("rewardId is required.");
        return null;
    }

    const currentUser = getAuth().currentUser;

    if (!currentUser) {
        console.log("User is not authenticated.");
        return null;
    }

    const points = getRewardPoints("referral");

    const userRef = doc(
        db,
        USERS_COLLECTION,
        rewardId,
    );

    const rewardRef = doc(
        collection(db, REWARDS_COLLECTION),
    );

    const reward: Reward = {
        id: rewardRef.id,
        userId: rewardId,
        type: "referral",
        title: "Referral Reward",
        description: "You earned points from a referral.",
        points,
    };

    await runTransaction(db, async (transaction) => {
        const userSnapshot = await transaction.get(userRef);

        if (!userSnapshot.exists()) {
            console.log("Referral user not found.");
            return null;
        }

        // Create reward history item
        transaction.set(rewardRef, {
            ...reward,
            createdAt: serverTimestamp(),
        });

        // Add points to user
        transaction.update(userRef, {
            rewardCount: increment(points),
            updatedAt: serverTimestamp(),
        });
    });

    return reward;
}