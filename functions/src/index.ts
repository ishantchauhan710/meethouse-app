import { setGlobalOptions } from "firebase-functions/v2";
import {
  onDocumentCreated,
  onDocumentUpdated,
} from "firebase-functions/v2/firestore";
import { onCall } from "firebase-functions/v2/https";

import { defineSecret } from "firebase-functions/params";
import { db } from "./firebase";
import { handleBotCreation } from "./service/bot";
import { sendNotification } from "./service/notification";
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

    console.log("Message:", message);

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

      const receiver =
        receiverSnap.data() as User;

      if (!receiver.fcmToken) {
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
          token: receiver.fcmToken,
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

      const receiver = receiverSnap.data() as User;

      if (!receiver.fcmToken) {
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
        token: receiver.fcmToken,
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

      const sender = senderSnap.data() as User;

      if (!sender.fcmToken) {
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
        token: sender.fcmToken,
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

export const ensureNearbyUsers = onCall({
  region: "asia-south2",
}, async (request) => {
  const {
    latitude,
    longitude,
    radiusInM,
  } = request.data;

  await handleBotCreation(latitude, longitude, radiusInM);

  return {
    success: true,
  };
});

export const getAgoraToken = onCall(
  {
    region: "asia-south2",
    secrets: [
      AGORA_APP_ID,
      AGORA_APP_CERTIFICATE,
    ],
  },
  async (request) => {
    // ------------------------------------------
    // Require Firebase authentication
    // ------------------------------------------

    console.log("getAgoraToken auth:", request.auth);
    console.log("getAgoraToken auth uid:", request.auth?.uid);

    if (!request.auth) {
      throw new Error("Authentication required");
    }

    if (!request.auth) {
      throw new Error(
        "Authentication required"
      );
    }

    // ------------------------------------------
    // Validate input
    // ------------------------------------------

    const channelName =
      request.data?.channelName;

    if (
      typeof channelName !== "string" ||
      !channelName.trim()
    ) {
      throw new Error(
        "channelName is required"
      );
    }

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

      throw new Error(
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
      "Agora token generated:",
      {
        uid: request.auth.uid,
        channelName,
      }
    );

    return {
      token,
      channelName,
      expiresIn:
        tokenExpirationInSeconds,
    };
  }
);
