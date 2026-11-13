import { setGlobalOptions } from "firebase-functions/v2";
import {
  onDocumentCreated,
  onDocumentUpdated,
} from "firebase-functions/v2/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";

import { defineSecret } from "firebase-functions/params";
import { db } from "./firebase";
import { handleBotCreation } from "./service/bot";
import { sendNotification } from "./service/notification";
import { requireAuthenticatedUid } from "./service/requireAuth";
import { Chat, Message, User } from "./types/db";

import {
  RtcRole,
  RtcTokenBuilder,
} from "agora-token";

setGlobalOptions({
  maxInstances: 10,
});

console.log("Cloud Functions initialized");

const AGORA_APP_ID =
  defineSecret("AGORA_APP_ID");

const AGORA_APP_CERTIFICATE =
  defineSecret("AGORA_APP_CERTIFICATE")

/**
 * Reads a user's FCM token from their private profile document.
 * Private fields live in `userPrivate`, never in the public user doc.
 */
async function getUserFcmToken(
  uid: string
): Promise<string | undefined> {
  const snapshot = await db
    .collection("userPrivate")
    .doc(uid)
    .get();

  if (!snapshot.exists) {
    return undefined;
  }

  const privateData = snapshot.data() as { fcmToken?: string };

  return privateData.fcmToken;
}

export const onMessageCreated = onDocumentCreated(
  "chats/{chatId}/messages/{messageId}",
  async (event) => {
    console.log("--------------------------------");
    console.log("onMessageCreated triggered");

    const message =
      event.data?.data() as Message | undefined;

    if (!message) {
      console.log("Message is undefined");
      return;
    }

    const { chatId } = event.params;

    console.log("Chat ID:", chatId);

    try {
      console.log("Loading chat...");

      const chatSnap = await db
        .collection("chats")
        .doc(chatId)
        .get();

      if (!chatSnap.exists) {
        console.log("Chat not found");
        return;
      }

      const chat =
        chatSnap.data() as Chat;

      console.log("Members:", chat.members);

      const receiverId = chat.members.find(
        id => id !== message.senderId
      );

      if (!receiverId) {
        console.log("Receiver not found");
        return;
      }

      console.log("Receiver:", receiverId);

      const receiverSnap = await db
        .collection("users")
        .doc(receiverId)
        .get();

      if (!receiverSnap.exists) {
        console.log("Receiver document not found");
        return;
      }

      const receiverToken = await getUserFcmToken(receiverId);

      if (!receiverToken) {
        console.log("Receiver has no FCM token");
        return;
      }

      console.log("Receiver token found");

      const senderSnap = await db
        .collection("users")
        .doc(message.senderId)
        .get();

      if (!senderSnap.exists) {
        console.log("Sender not found");
        return;
      }

      const sender =
        senderSnap.data() as User;

      console.log(
        "Sender:",
        sender.displayName
      );

      const response =
        await sendNotification({
          token: receiverToken,
          title: sender.displayName,
          body:
            message.text ??
            "Sent you a message",
          // imageUrl:
          //   sender.profilePictureUrl,
          data: {
            type: "chat",
            chatId: chatId || "",
            senderId: sender.uid || "",
            senderName: sender.displayName || "",
            senderPhoto: sender.profilePictureUrl || "",
          },
        });

      console.log(
        "Notification sent"
      );
      console.log(
        "FCM Response:",
        response
      );
    } catch (error) {
      console.error(
        "Notification failed"
      );
      console.error(error);
    }

    console.log("--------------------------------");
  }
);

export const onChatRequestCreated = onDocumentCreated(
  "chat_requests/{requestId}",
  async (event) => {
    console.log("--------------------------------");
    console.log("onChatRequestCreated triggered");

    const request = event.data?.data();

    if (!request) {
      console.log("Request is undefined");
      return;
    }

    try {
      const receiverSnap = await db
        .collection("users")
        .doc(request.receiverId)
        .get();

      if (!receiverSnap.exists) {
        console.log("Receiver not found");
        return;
      }

      const receiverToken = await getUserFcmToken(request.receiverId);

      if (!receiverToken) {
        console.log("Receiver has no FCM token");
        return;
      }

      const senderSnap = await db
        .collection("users")
        .doc(request.senderId)
        .get();

      if (!senderSnap.exists) {
        console.log("Sender not found");
        return;
      }

      const sender = senderSnap.data() as User;

      const response = await sendNotification({
        token: receiverToken,
        title: "New Chat Request",
        body: `${sender.displayName} wants to chat with you`,
        data: {
          type: "chat_request",
          requestId: request.id ?? "",
          senderId: sender.uid ?? "",
          senderName: sender.displayName ?? "",
          senderPhoto: sender.profilePictureUrl ?? "",
        },
      });

      console.log("Notification sent");
      console.log(response);
    } catch (error) {
      console.error(error);
    }

    console.log("--------------------------------");
  }
);

export const onChatRequestAccepted = onDocumentUpdated(
  "chat_requests/{requestId}",
  async (event) => {
    console.log("--------------------------------");
    console.log("onChatRequestAccepted triggered");

    const before = event.data?.before.data();
    const after = event.data?.after.data();

    if (!before || !after) return;

    // only notify when pending -> accepted
    if (
      before.status !== "pending" ||
      after.status !== "accepted"
    ) {
      return;
    }

    try {
      const senderSnap = await db
        .collection("users")
        .doc(after.senderId)
        .get();

      if (!senderSnap.exists) {
        console.log("Sender not found");
        return;
      }

      const senderToken = await getUserFcmToken(after.senderId);

      if (!senderToken) {
        console.log("Sender has no FCM token");
        return;
      }

      const receiverSnap = await db
        .collection("users")
        .doc(after.receiverId)
        .get();

      if (!receiverSnap.exists) {
        console.log("Receiver not found");
        return;
      }

      const receiver = receiverSnap.data() as User;

      const chatId = [after.senderId, after.receiverId]
        .sort()
        .join("_");

      const response = await sendNotification({
        token: senderToken,
        title: "Chat Request Accepted",
        body: `${receiver.displayName} accepted your chat request`,
        data: {
          type: "chat_accepted",
          chatId: chatId ?? "",
          receiverId: receiver.uid ?? "",
          receiverName: receiver.displayName ?? "",
          receiverPhoto:
            receiver.profilePictureUrl ?? "",
        },
      });

      console.log("Notification sent");
      console.log(response);
    } catch (error) {
      console.error(error);
    }

    console.log("--------------------------------");
  }
);

import { Timestamp } from "firebase-admin/firestore";
import {
  onDocumentWritten,
} from "firebase-functions/v2/firestore";

export const onProfileViewed = onDocumentWritten(
  "profileVisits/{visitId}",
  async (event) => {
    const before = event.data?.before;
    const after = event.data?.after;

    // Ignore deletes
    if (!after?.exists) return;

    const visit = after.data();

    if (!visit) return;

    const visitorId = visit.visitorId;
    const profileOwnerId = visit.profileOwnerId;

    if (!visitorId || !profileOwnerId) return;

    // Don't notify yourself
    if (visitorId === profileOwnerId) return;

    // Only continue when lastVisitedAt changed.
    // This also allows the first document creation.
    const beforeVisitedAt =
      before?.exists
        ? before.data()?.lastVisitedAt?.toMillis?.()
        : null;

    const afterVisitedAt =
      visit.lastVisitedAt?.toMillis?.();

    if (
      beforeVisitedAt &&
      afterVisitedAt &&
      beforeVisitedAt === afterVisitedAt
    ) {
      return;
    }

    // Get visitor and profile owner
    const [visitorSnap, ownerSnap] = await Promise.all([
      db
        .collection("users")
        .doc(visitorId)
        .get(),

      db
        .collection("users")
        .doc(profileOwnerId)
        .get(),
    ]);

    if (!visitorSnap.exists || !ownerSnap.exists) return;

    const visitor = visitorSnap.data();
    const owner = ownerSnap.data();

    if (!visitor || !owner) return;

    // Don't notify if visitor is using Ghost Mode
    if (visitor.ghostMode === true) return;

    const fcmToken = await getUserFcmToken(profileOwnerId);

    if (!fcmToken) return;

    const isPremium = owner.hasPremium === true;

    // 30-minute global cooldown
    const lastViewedNotificationTime =
      owner.lastViewedNotificationTime?.toDate?.() ?? null;

    if (lastViewedNotificationTime) {
      const minutesSince =
        (Date.now() - lastViewedNotificationTime.getTime()) /
        (1000 * 60);

      if (minutesSince < 30) {
        return;
      }
    }

    // Premium users can see who viewed them
    if (isPremium) {
      await sendNotification({
        token: fcmToken,
        title: "👀 Profile Viewed",
        body: `${visitor.displayName ?? "Someone"} viewed your profile`,
        data: {
          type: "profile_view",
          visitorId: visitor.uid ?? visitorId,
          visitorName: visitor.displayName ?? "",
          visitorPhoto:
            visitor.profilePictureUrl ?? "",
        },
      });
    } else {
      // Free users don't get the visitor's identity
      await sendNotification({
        token: fcmToken,
        title: "👀 Profile Viewed",
        body: "Someone viewed your profile. Upgrade to Premium to see who.",
        data: {
          type: "profile_view",
        },
      });
    }

    // Start the 30-minute cooldown
    await db
      .collection("users")
      .doc(profileOwnerId)
      .update({
        lastViewedNotificationTime: Timestamp.now(),
      });
  }
);

// Rejects seed requests whose coordinates or radius are out of range.
// The handler trusts nothing from the client: invalid values are a
// client bug or a probing attempt, never a seeding run.
function validateSeedCoordinates(
  latitude: unknown,
  longitude: unknown,
  radiusInM: unknown
): void {
  if (
    typeof latitude !== "number" ||
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90
  ) {
    throw new HttpsError(
      "invalid-argument",
      "latitude must be a number between -90 and 90."
    );
  }

  if (
    typeof longitude !== "number" ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new HttpsError(
      "invalid-argument",
      "longitude must be a number between -180 and 180."
    );
  }

  if (
    typeof radiusInM !== "number" ||
    !Number.isFinite(radiusInM) ||
    radiusInM <= 0 ||
    radiusInM > 25000
  ) {
    throw new HttpsError(
      "invalid-argument",
      "radiusInM must be greater than 0 and at most 25000."
    );
  }
}

// At most one seeding run per user per 10 minutes, enforced atomically
// in a transaction so parallel calls cannot both slip through. A
// cooldown hit returns false: the caller returns success without
// seeding, because the client fire-and-forgets this call and a thrown
// error would be an unhandled rejection.
async function allowBotSeeding(uid: string): Promise<boolean> {
  const cooldownRef = db.collection("botSeedCooldown").doc(uid);

  return db.runTransaction(async (transaction) => {
    const cooldownSnapshot = await transaction.get(cooldownRef);
    const lastSeedAt = cooldownSnapshot.exists
      ? cooldownSnapshot.data()?.lastSeedAt
      : undefined;

    if (
      typeof lastSeedAt === "number" &&
      Date.now() - lastSeedAt < 10 * 60 * 1000
    ) {
      return false;
    }

    transaction.set(cooldownRef, { lastSeedAt: Date.now() });

    return true;
  });
}

// Seeds demo users near a signed-in caller, rate-limited to one run
// per user per 10 minutes. Unauthenticated calls are rejected before
// any work, and invalid coordinates never reach the seeder.
export const ensureNearbyUsers = onCall({
  region: "asia-south2",
}, async (request) => {
  const callerUid = requireAuthenticatedUid(request);

  const {
    latitude,
    longitude,
    radiusInM,
  } = request.data ?? {};

  validateSeedCoordinates(latitude, longitude, radiusInM);

  const allowed = await allowBotSeeding(callerUid);

  if (!allowed) {
    return {
      success: true,
      seeded: false,
      reason: "cooldown",
    };
  }

  await handleBotCreation(latitude, longitude, radiusInM);

  return {
    success: true,
    seeded: true,
  };
});

// Throws unless the caller is a member of the chat that names the
// channel, and neither member has blocked the other. A missing chat
// and a non-member get the same denial so callers cannot probe for
// chat existence.
async function assertCallMembership(
  callerUid: string,
  channelName: string
): Promise<void> {
  const chatSnapshot = await db
    .collection("chats")
    .doc(channelName)
    .get();

  if (!chatSnapshot.exists) {
    throw new HttpsError(
      "permission-denied",
      "You are not a member of this call."
    );
  }

  const chat = chatSnapshot.data() as Chat;

  if (!chat.members.includes(callerUid)) {
    throw new HttpsError(
      "permission-denied",
      "You are not a member of this call."
    );
  }

  const otherUids = chat.members.filter(
    (uid) => uid !== callerUid
  );

  const memberSnapshots = await Promise.all(
    [callerUid, ...otherUids].map((uid) =>
      db.collection("users").doc(uid).get()
    )
  );

  const callerProfile = memberSnapshots[0].data() as User | undefined;
  const callerBlocked = callerProfile?.blockedUserIds ?? [];

  for (let i = 1; i < memberSnapshots.length; i++) {
    const otherMember = memberSnapshots[i].data() as User | undefined;

    if (
      callerBlocked.includes(otherUids[i - 1]) ||
      (otherMember?.blockedUserIds ?? []).includes(callerUid)
    ) {
      throw new HttpsError(
        "permission-denied",
        "You are not a member of this call."
      );
    }
  }
}

// Issues an Agora call token only to a verified member of the chat
// that names the channel, while neither member has blocked the other.
export const getAgoraToken = onCall(
  {
    region: "asia-south2",
    secrets: [
      AGORA_APP_ID,
      AGORA_APP_CERTIFICATE,
    ],
  },
  async (request) => {
    const callerUid = requireAuthenticatedUid(request, "Authentication required");

    const channelName =
      request.data?.channelName;

    if (
      typeof channelName !== "string" ||
      !channelName.trim()
    ) {
      throw new HttpsError(
        "invalid-argument",
        "channelName is required"
      );
    }

    await assertCallMembership(callerUid, channelName);

    // ------------------------------------------
    // Agora credentials
    // ------------------------------------------

    const appId =
      AGORA_APP_ID.value();

    const appCertificate =
      AGORA_APP_CERTIFICATE.value();

    if (!appId || !appCertificate) {
      console.error(
        "Agora credentials are missing"
      );

      throw new HttpsError(
        "internal",
        "Agora configuration missing"
      );
    }

    // ------------------------------------------
    // Token expiration
    // ------------------------------------------

    const tokenExpirationInSeconds =
      60 * 60;

    // ------------------------------------------
    // Your current React Native client joins
    // with UID 0, which tells Agora to assign
    // the actual UID.
    // ------------------------------------------

    const uid = 0;

    // ------------------------------------------
    // Generate RTC publisher token
    // ------------------------------------------

    const privilegeExpirationInSeconds = 60 * 60;

    const token =
      RtcTokenBuilder.buildTokenWithUid(
        appId,
        appCertificate,
        channelName,
        uid,
        RtcRole.PUBLISHER,
        tokenExpirationInSeconds,
        privilegeExpirationInSeconds
      );

    console.log(
      "Agora token generated for user:",
      callerUid
    );

    return {
      token,
      channelName,
      expiresIn:
        tokenExpirationInSeconds,
    };
  }
);

// Server-side replacements for client-trusted writes (H-04/H-05).
export {
  claimDailyReward,
  claimRewardCoupon,
  grantReferralReward,
  redeemCouponCallable,
} from "./service/rewards";
export { submitProfileRating } from "./service/ratings";
export { sendChatRequest } from "./service/chatRequests";
export { revenueCatWebhook } from "./service/revenuecat";

