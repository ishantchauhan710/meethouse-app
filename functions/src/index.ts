import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { setGlobalOptions } from "firebase-functions/v2";
import { onDocumentCreated, onDocumentUpdated } from "firebase-functions/v2/firestore";

import { sendNotification } from "./service/notification";

import { Chat, Message, User } from "./types/db";

initializeApp();

setGlobalOptions({
  maxInstances: 10,
});

const db = getFirestore();

console.log("Cloud Functions initialized");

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


import { HttpsError, onCall } from "firebase-functions/https";
import { maybeSeedBotsForArea as seedBots } from "./service/bot";

export const maybeSeedBotsForArea = onCall(async (request) => {
  console.log("--------------------------------");
  console.log("maybeSeedBotsForArea triggered");

  const userId = request.auth?.uid;

  if (!userId) {
    throw new HttpsError(
      "unauthenticated",
      "You must be logged in."
    );
  }

  const { latitude, longitude } = request.data;

  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new HttpsError(
      "invalid-argument",
      "Invalid location."
    );
  }

  console.log("Calling seedBots:", {
    userId,
    latitude,
    longitude,
  });

  return seedBots(
    userId,
    latitude,
    longitude
  );
});