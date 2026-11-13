import { getApp } from "@react-native-firebase/app";
import { getAuth } from "@react-native-firebase/auth";
import {
    collection,
    getDocs,
    getFirestore,
    orderBy,
    query,
    Timestamp,
    where
} from "@react-native-firebase/firestore";
import {
    getFunctions,
    httpsCallable,
} from "@react-native-firebase/functions";

import { Coupon, CouponType } from "../../types/db";

const db = getFirestore();
const functions = getFunctions(getApp(), "asia-south2");

export const COUPONS_COLLECTION = "coupons";
export const COUPON_COST = 1500;

type ClaimRewardCouponResponse = {
    id: string;
    code: string;
    type: CouponType;
    userId: string;
    status: "active";
    expiresAt: string;
};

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

    const callable = httpsCallable<
        { type: CouponType },
        ClaimRewardCouponResponse
    >(functions, "claimRewardCoupon");

    const result = await callable({ type });
    const data = result.data;

    return {
        id: data.id,
        code: data.code,
        type: data.type,
        userId: data.userId,
        status: data.status,
        expiresAt: Timestamp.fromDate(new Date(data.expiresAt)),
    };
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

    const callable = httpsCallable<
        { couponId: string },
        { success: boolean; premiumExpiresOn: string }
    >(functions, "redeemCouponCallable");

    await callable({ couponId: couponId.trim() });

    return true;
}
