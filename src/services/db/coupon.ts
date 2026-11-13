import {
    collection,
    getDocs,
    getFirestore,
    orderBy,
    query,
    Timestamp,
    where
} from "@react-native-firebase/firestore";
import { httpsCallable } from "@react-native-firebase/functions";

import { Coupon, CouponType } from "../../types/db";
import { requireOwner, requireSignedInUser } from "./authGuard";
import { cloudFunctions } from "./functions";

const db = getFirestore();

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

// Claims a premium coupon by spending points. The balance check
// and deduction run in the server callable, so points cannot be
// spent twice or fabricated client-side.
export async function createCoupon(
    userId: string,
    type: CouponType,
): Promise<Coupon> {

    requireOwner(userId);

    const callable = httpsCallable<
        { type: CouponType },
        ClaimRewardCouponResponse
    >(cloudFunctions, "claimRewardCoupon");

    const result = await callable({ type });
    const responseData = result.data;

    return {
        id: responseData.id,
        code: responseData.code,
        type: responseData.type,
        userId: responseData.userId,
        status: responseData.status,
        expiresAt: Timestamp.fromDate(new Date(responseData.expiresAt)),
    };
}

// Lists the caller's own coupons, newest first. An empty user id
// returns an empty list instead of erroring.
export async function getUserCoupons(
    userId: string,
): Promise<Coupon[]> {
    if (!userId) {
        return [];
    }

    requireOwner(userId);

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

// Redeems a coupon for premium time. The server callable verifies
// the coupon and grants premium; the client never writes it.
export async function redeemCoupon(
    couponId: string,
): Promise<boolean> {
    requireSignedInUser();

    if (!couponId.trim()) {
        throw new Error("Coupon ID is required.");
    }

    const callable = httpsCallable<
        { couponId: string },
        { success: boolean; premiumExpiresOn: string }
    >(cloudFunctions, "redeemCouponCallable");

    await callable({ couponId: couponId.trim() });

    return true;
}
