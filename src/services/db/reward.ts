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

        transaction.set(rewardRef, {
            ...reward,
            createdAt: serverTimestamp(),
        });

        transaction.update(userRef, {
            rewardCount: increment(points),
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
            return 10;
        case "referral":
            return 20;
        default:
            return 0;
    }
}