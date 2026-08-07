import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { setGlobalOptions } from "firebase-functions/v2";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { sendNotification } from "./service/notification";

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

    const message = event.data?.data();

    if (!message) {
      console.log("Message is undefined");
      return;
    }

    console.log("Message:", JSON.stringify(message));

    const { chatId } = event.params;

    console.log("Chat ID:", chatId);

    try {
      console.log("Loading chat document...");

      const chatSnap = await db
        .collection("chats")
        .doc(chatId)
        .get();

      if (!chatSnap.exists) {
        console.log("Chat does not exist");
        return;
      }

      console.log("Chat loaded");

      const chat = chatSnap.data()!;

      console.log("Members:", chat.members);

      const receiverId = chat.members.find(
        (id: string) => id !== message.senderId
      );

      if (!receiverId) {
        console.log("Receiver not found");
        return;
      }

      console.log("Receiver ID:", receiverId);

      console.log("Loading receiver...");

      const receiverSnap = await db
        .collection("users")
        .doc(receiverId)
        .get();

      if (!receiverSnap.exists) {
        console.log("Receiver document not found");
        return;
      }

      const receiver = receiverSnap.data();

      console.log(
        "Receiver token:",
        receiver?.fcmToken ?? "null"
      );

      if (!receiver?.fcmToken) {
        console.log("Receiver has no FCM token");
        return;
      }

      console.log("Loading sender...");

      const senderSnap = await db
        .collection("users")
        .doc(message.senderId)
        .get();

      const sender = senderSnap.exists
        ? senderSnap.data()
        : null;

      console.log(
        "Sender:",
        sender?.name ?? "Unknown"
      );

      console.log("Calling sendNotification...");

      const response = await sendNotification({
        token: receiver.fcmToken,
        title: sender?.name ?? "New message",
        body: message.text || "Sent you a message",
        data: {
          type: "chat",
          chatId,
          senderId: message.senderId,
        },
      });

      console.log("Notification sent successfully");
      console.log("FCM response:", response);
    } catch (error) {
      console.error("Notification failed");
      console.error(error);
    }

    console.log("--------------------------------");
  }
);