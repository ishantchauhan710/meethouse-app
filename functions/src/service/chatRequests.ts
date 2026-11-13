// Chat-request callable. The block check and daily-limit check run
// here, server-side, so a client cannot bypass them.
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";

import { db } from "../firebase";
import { requireAuthenticatedUid } from "./requireAuth";
import { User } from "../types/db";

const MAX_MESSAGE_LENGTH = 2000;

/**
 * Sends a chat request. Replaces the client-side createChatRequest
 * transaction: the block check and the daily-limit check now run
 * server-side, and hitting the limit throws instead of silently
 * returning without creating the request.
 */
export const sendChatRequest = onCall(
  {
    region: "asia-south2",
  },
  async (request) => {
    const senderId = requireAuthenticatedUid(request);
    const { receiverId, message } = request.data ?? {};

    if (typeof receiverId !== "string" || !receiverId) {
      throw new HttpsError(
        "invalid-argument",
        "receiverId is required."
      );
    }

    if (senderId === receiverId) {
      throw new HttpsError(
        "invalid-argument",
        "You cannot send a chat request to yourself."
      );
    }

    if (typeof message !== "string" || !message.trim()) {
      throw new HttpsError(
        "invalid-argument",
        "A message is required."
      );
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      throw new HttpsError(
        "invalid-argument",
        "Message is too long."
      );
    }

    const userRef = db.collection("users").doc(senderId);
    const receiverRef = db.collection("users").doc(receiverId);
    const requestRef = db.collection("chat_requests").doc();

    let updatedCount = 0;
    let maxRequests = 5;
    let nextReset = new Date();
    const createdAt = new Date();

    await db.runTransaction(async (transaction) => {
      const userSnapshot = await transaction.get(userRef);

      if (!userSnapshot.exists) {
        throw new HttpsError("not-found", "User not found.");
      }

      const receiverSnapshot = await transaction.get(receiverRef);

      if (!receiverSnapshot.exists) {
        throw new HttpsError("not-found", "User not found.");
      }

      const user = userSnapshot.data() as User;
      const receiver = receiverSnapshot.data() as User;

      if (
        (user.blockedUserIds ?? []).includes(receiverId) ||
        (receiver.blockedUserIds ?? []).includes(senderId)
      ) {
        throw new HttpsError(
          "permission-denied",
          "You cannot send a chat request to this user."
        );
      }

      const now = new Date();

      maxRequests = user.maxRequestsPerDay ?? 5;
      const resetAt = user.resetLimitsOn?.toDate?.() ?? undefined;
      const shouldReset = !resetAt || now >= resetAt;

      const currentCount = shouldReset
        ? 0
        : (user.requestsSentCount ?? 0);

      if (
        currentCount >= maxRequests &&
        !user.hasPremium &&
        !shouldReset
      ) {
        throw new HttpsError(
          "resource-exhausted",
          "DAILY_LIMIT_REACHED"
        );
      }

      nextReset = shouldReset ? new Date(now) : new Date(resetAt!);

      if (shouldReset) {
        nextReset.setDate(nextReset.getDate() + 1);
        nextReset.setHours(0, 0, 0, 0);
      }

      updatedCount = currentCount + 1;

      transaction.update(userRef, {
        maxRequestsPerDay: maxRequests,
        requestsSentCount: updatedCount,
        resetLimitsOn: Timestamp.fromDate(nextReset),
        updatedAt: FieldValue.serverTimestamp(),
      });

      transaction.set(requestRef, {
        id: requestRef.id,
        senderId,
        receiverId,
        message,
        status: "pending",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    });

    return {
      request: {
        id: requestRef.id,
        senderId,
        receiverId,
        message,
        status: "pending",
        createdAt: createdAt.toISOString(),
        updatedAt: createdAt.toISOString(),
      },
      counts: {
        maxRequestsPerDay: maxRequests,
        requestsSentCount: updatedCount,
        resetLimitsOn: nextReset.toISOString(),
      },
    };
  }
);
