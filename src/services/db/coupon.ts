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
    Timestamp,
    where
} from "@react-native-firebase/firestore";

import { Coupon, CouponType } from "../../types/db";
import { USERS_COLLECTION } from "./user";

const db = getFirestore();

export const COUPONS_COLLECTION = "coupons";
export const COUPON_COST = 1500;

export async function createCoupon(
    userId: string,
    type: CouponType,
): Promise<Coupon> {

    const currentUser = getAuth().currentUser;

    if (!currentUser) {
        throw new Error("User is not authenticated.");
    }

    if (currentUser.uid !== userId) {
        throw new Error("Unauthorized.");
    }

    const code =
        type === "reward"
            ? "REWARD7DAYS"
            : "COUPON7DAYS";

    // Unique Firestore document ID
    const couponRef = doc(
        collection(db, COUPONS_COLLECTION),
    );

    const userRef = doc(
        db,
        USERS_COLLECTION,
        userId,
    );

    // Expires in 30 days
    const expiresAt = new Date(
        Date.now() + 30 * 24 * 60 * 60 * 1000,
    );

    const coupon: Coupon = {
        id: couponRef.id,
        code,
        type,
        userId,
        status: "active",
        expiresAt: Timestamp.fromDate(expiresAt),
    };

    await runTransaction(db, async (transaction) => {
        const userSnapshot = await transaction.get(userRef);

        if (!userSnapshot.exists()) {
            throw new Error("User profile not found.");
        }

        const userData = userSnapshot.data();
        const rewardCount = userData.rewardCount ?? 0;

        if (rewardCount < COUPON_COST) {
            throw new Error(
                `You need ${COUPON_COST} points to claim this coupon.`,
            );
        }

        // Create coupon
        transaction.set(couponRef, {
            ...coupon,
            createdAt: serverTimestamp(),
        });

        // Deduct points
        transaction.update(userRef, {
            rewardCount: increment(-COUPON_COST),
            updatedAt: serverTimestamp(),
        });
    });

    // Return the newly created coupon
    return coupon;
}

export async function getUserCoupons(
    userId: string,
): Promise<Coupon[]> {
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

    const couponsQuery = query(
        collection(db, COUPONS_COLLECTION),
        where("userId", "==", userId),
        orderBy("createdAt", "desc"),
    );

    const snapshot = await getDocs(couponsQuery);

    return snapshot.docs.map(
        (document) => document.data() as Coupon,
    );
}

export async function redeemCoupon(
    couponId: string,
): Promise<boolean> {
    const currentUser = getAuth().currentUser;

    if (!currentUser) {
        throw new Error("User is not authenticated.");
    }

    if (!couponId.trim()) {
        throw new Error("Coupon ID is required.");
    }

    const userId = currentUser.uid;

    const couponRef = doc(
        db,
        COUPONS_COLLECTION,
        couponId.trim(),
    );

    const userRef = doc(
        db,
        USERS_COLLECTION,
        userId,
    );

    await runTransaction(db, async (transaction) => {
        const couponSnapshot =
            await transaction.get(couponRef);

        if (!couponSnapshot.exists()) {
            throw new Error("Coupon not found.");
        }

        const coupon =
            couponSnapshot.data() as Coupon;

        if (coupon.userId !== userId) {
            throw new Error(
                "This coupon does not belong to you.",
            );
        }

        if (coupon.status !== "active") {
            throw new Error(
                "Coupon is no longer active.",
            );
        }

        if (
            coupon.expiresAt &&
            coupon.expiresAt.toDate() < new Date()
        ) {
            throw new Error("Coupon has expired.");
        }

        const userSnapshot =
            await transaction.get(userRef);

        if (!userSnapshot.exists()) {
            throw new Error("User profile not found.");
        }

        const userData = userSnapshot.data();

        // Don't redeem if Premium is already active
        if (userData.hasPremium === true) {
            throw new Error(
                "Premium is already active.",
            );
        }

        // Mark this exact coupon as used
        transaction.update(couponRef, {
            status: "used",
            usedAt: serverTimestamp(),
        });

        // Activate Premium
        transaction.update(userRef, {
            hasPremium: true,
            updatedAt: serverTimestamp(),
        });
    });

    return true;
}