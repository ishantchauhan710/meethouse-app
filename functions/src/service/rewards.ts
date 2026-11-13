// Reward, coupon, and referral callables. Points balances, coupon
// issuance, and premium grants all run here, in transactions, so
// clients cannot fabricate points, coupons, or premium status.
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";

import { db } from "../firebase";
import { requireAuthenticatedUid } from "./requireAuth";
import { Coupon, User } from "../types/db";

const COUPON_COST = 1500;
const COUPON_VALIDITY_DAYS = 30;
const PREMIUM_GRANT_DAYS = 7;
const REFERRAL_POINTS = 250;

/**
 * Claims a premium coupon by spending reward points.
 * Replaces the client-side createCoupon: the balance check and the
 * deduction now run in a server transaction, so points cannot be
 * spent twice or fabricated.
 */
export const claimRewardCoupon = onCall(
  {
    region: "asia-south2",
  },
  async (request) => {
    const uid = requireAuthenticatedUid(request);
    const { type } = request.data ?? {};

    if (type !== "reward" && type !== "custom") {
      throw new HttpsError(
        "invalid-argument",
        "type must be reward or custom."
      );
    }

    const code = type === "reward" ? "REWARD7DAYS" : "COUPON7DAYS";
    const couponRef = db.collection("coupons").doc();
    const userRef = db.collection("users").doc(uid);
    const expiresAt = new Date(
      Date.now() + COUPON_VALIDITY_DAYS * 24 * 60 * 60 * 1000
    );

    await db.runTransaction(async (transaction) => {
      const userSnapshot = await transaction.get(userRef);

      if (!userSnapshot.exists) {
        throw new HttpsError(
          "not-found",
          "User profile not found."
        );
      }

      const rewardCount = (userSnapshot.data() as User).rewardCount ?? 0;

      if (rewardCount < COUPON_COST) {
        throw new HttpsError(
          "failed-precondition",
          `You need ${COUPON_COST} points to claim this coupon.`
        );
      }

      transaction.set(couponRef, {
        id: couponRef.id,
        code,
        type,
        userId: uid,
        status: "active",
        expiresAt: Timestamp.fromDate(expiresAt),
        createdAt: FieldValue.serverTimestamp(),
      });

      transaction.update(userRef, {
        rewardCount: FieldValue.increment(-COUPON_COST),
        updatedAt: FieldValue.serverTimestamp(),
      });
    });

    return {
      id: couponRef.id,
      code,
      type,
      userId: uid,
      status: "active",
      expiresAt: expiresAt.toISOString(),
    };
  }
);

/**
 * Redeems a coupon for 7 days of premium. Replaces the client-side
 * redeemCoupon, which granted premium with no expiry at all.
 */
export const redeemCouponCallable = onCall(
  {
    region: "asia-south2",
  },
  async (request) => {
    const uid = requireAuthenticatedUid(request);
    const couponId = request.data?.couponId;

    if (typeof couponId !== "string" || !couponId.trim()) {
      throw new HttpsError(
        "invalid-argument",
        "Coupon ID is required."
      );
    }

    const couponRef = db
      .collection("coupons")
      .doc(couponId.trim());
    const userRef = db.collection("users").doc(uid);
    const now = new Date();
    const premiumExpiresOn = new Date(
      now.getTime() + PREMIUM_GRANT_DAYS * 24 * 60 * 60 * 1000
    );

    await db.runTransaction(async (transaction) => {
      const couponSnapshot = await transaction.get(couponRef);

      if (!couponSnapshot.exists) {
        throw new HttpsError("not-found", "Coupon not found.");
      }

      const coupon = couponSnapshot.data() as Coupon;

      if (coupon.userId !== uid) {
        throw new HttpsError(
          "permission-denied",
          "This coupon does not belong to you."
        );
      }

      if (coupon.status !== "active") {
        throw new HttpsError(
          "failed-precondition",
          "Coupon is no longer active."
        );
      }

      if (coupon.expiresAt && coupon.expiresAt.toDate() < now) {
        throw new HttpsError(
          "failed-precondition",
          "Coupon has expired."
        );
      }

      const userSnapshot = await transaction.get(userRef);

      if (!userSnapshot.exists) {
        throw new HttpsError(
          "not-found",
          "User profile not found."
        );
      }

      if ((userSnapshot.data() as User).hasPremium === true) {
        throw new HttpsError(
          "failed-precondition",
          "Premium is already active."
        );
      }

      transaction.update(couponRef, {
        status: "used",
        usedAt: FieldValue.serverTimestamp(),
      });

      transaction.update(userRef, {
        hasPremium: true,
        premiumActivatedOn: Timestamp.fromDate(now),
        premiumExpiresOn: Timestamp.fromDate(premiumExpiresOn),
        updatedAt: FieldValue.serverTimestamp(),
      });
    });

    return {
      success: true,
      premiumExpiresOn: premiumExpiresOn.toISOString(),
    };
  }
);

/**
 * Grants the referral reward to both the referrer and the new user.
 * Replaces the client-side giveReferralPoints. A marker document in
 * `referralRewards/{newUid}` makes the grant once-only per new user,
 * inside the same transaction as the point updates.
 */
export const grantReferralReward = onCall(
  {
    region: "asia-south2",
  },
  async (request) => {
    const uid = requireAuthenticatedUid(request);
    const referralId = request.data?.referralId;

    if (typeof referralId !== "string" || !referralId) {
      throw new HttpsError(
        "invalid-argument",
        "referralId is required."
      );
    }

    const usersSnapshot = await db
      .collection("users")
      .where("referralId", "==", referralId)
      .limit(1)
      .get();

    if (usersSnapshot.empty) {
      return { rewards: null };
    }

    const referrerDocument = usersSnapshot.docs[0];

    if (referrerDocument.id === uid) {
      return { rewards: null };
    }

    const markerRef = db.collection("referralRewards").doc(uid);
    const loggedInRewardRef = db.collection("rewards").doc();
    const referredRewardRef = db.collection("rewards").doc();
    const loggedInUserRef = db.collection("users").doc(uid);
    const referrerRef = db.collection("users").doc(referrerDocument.id);
    const createdAt = new Date().toISOString();

    const granted = await db.runTransaction(async (transaction) => {
      const markerSnapshot = await transaction.get(markerRef);

      if (markerSnapshot.exists) {
        return false;
      }

      const loggedInSnapshot = await transaction.get(loggedInUserRef);
      const referrerSnapshot = await transaction.get(referrerRef);

      if (!loggedInSnapshot.exists || !referrerSnapshot.exists) {
        return false;
      }

      transaction.set(markerRef, {
        referralId,
        referrerId: referrerDocument.id,
        createdAt: FieldValue.serverTimestamp(),
      });

      transaction.set(loggedInRewardRef, {
        id: loggedInRewardRef.id,
        userId: uid,
        type: "referral",
        title: "Referral Reward",
        description: "You earned points for referring a user.",
        points: REFERRAL_POINTS,
        createdAt: FieldValue.serverTimestamp(),
      });

      transaction.set(referredRewardRef, {
        id: referredRewardRef.id,
        userId: referrerDocument.id,
        type: "referral",
        title: "Welcome Referral Reward",
        description: "You earned points for joining through a referral.",
        points: REFERRAL_POINTS,
        createdAt: FieldValue.serverTimestamp(),
      });

      transaction.update(loggedInUserRef, {
        rewardCount: FieldValue.increment(REFERRAL_POINTS),
        updatedAt: FieldValue.serverTimestamp(),
      });

      transaction.update(referrerRef, {
        rewardCount: FieldValue.increment(REFERRAL_POINTS),
        updatedAt: FieldValue.serverTimestamp(),
      });

      return true;
    });

    if (!granted) {
      return { rewards: null };
    }

    const sharedRewardFields = {
      type: "referral",
      points: REFERRAL_POINTS,
      createdAt,
    };

    return {
      rewards: [
        {
          id: loggedInRewardRef.id,
          userId: uid,
          title: "Referral Reward",
          description: "You earned points for referring a user.",
          ...sharedRewardFields,
        },
        {
          id: referredRewardRef.id,
          userId: referrerDocument.id,
          title: "Welcome Referral Reward",
          description: "You earned points for joining through a referral.",
          ...sharedRewardFields,
        },
      ],
    };
  }
);

/**
 * Claims the daily login reward. Replaces the client-side createReward:
 * the once-per-day check and the random 15-21 points are computed
 * server-side. The day boundary is UTC (the client used local time).
 */
export const claimDailyReward = onCall(
  {
    region: "asia-south2",
  },
  async (request) => {
    const uid = requireAuthenticatedUid(request);
    const { type, title, description } = request.data ?? {};

    if (type !== "daily_login") {
      throw new HttpsError(
        "invalid-argument",
        "Only daily_login rewards can be claimed here."
      );
    }

    if (typeof title !== "string" || typeof description !== "string") {
      throw new HttpsError(
        "invalid-argument",
        "title and description are required."
      );
    }

    const points = Math.floor(Math.random() * 7) + 15; // 15-21
    const rewardRef = db.collection("rewards").doc();
    const userRef = db.collection("users").doc(uid);
    const createdAt = new Date();

    await db.runTransaction(async (transaction) => {
      const userSnapshot = await transaction.get(userRef);

      if (!userSnapshot.exists) {
        throw new HttpsError(
          "not-found",
          "User profile not found."
        );
      }

      const lastClaimed =
        (userSnapshot.data() as User).lastRewardClaimedOn?.toDate?.() ??
        null;

      if (lastClaimed && isSameUtcDay(lastClaimed, createdAt)) {
        throw new HttpsError(
          "failed-precondition",
          "Reward already claimed today."
        );
      }

      transaction.set(rewardRef, {
        id: rewardRef.id,
        userId: uid,
        type: "daily_login",
        title,
        description,
        points,
        createdAt: FieldValue.serverTimestamp(),
      });

      transaction.update(userRef, {
        rewardCount: FieldValue.increment(points),
        lastRewardClaimedOn: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    });

    return {
      id: rewardRef.id,
      userId: uid,
      type: "daily_login",
      title,
      description,
      points,
      createdAt: createdAt.toISOString(),
    };
  }
);

// True when two timestamps fall on the same UTC calendar day.
// Daily rewards reset on UTC days, not device-local days, so a
// timezone change cannot earn an extra claim.
function isSameUtcDay(firstDate: Date, secondDate: Date): boolean {
  return (
    firstDate.getUTCFullYear() === secondDate.getUTCFullYear() &&
    firstDate.getUTCMonth() === secondDate.getUTCMonth() &&
    firstDate.getUTCDate() === secondDate.getUTCDate()
  );
}
