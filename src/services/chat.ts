import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    getFirestore,
    onSnapshot,
    orderBy,
    query,
    runTransaction,
    serverTimestamp,
    Unsubscribe,
    updateDoc,
    where
} from "@react-native-firebase/firestore";

import { getAuth } from "@react-native-firebase/auth";

import { Chat } from "../types/db";

const db = getFirestore();

const CHATS_COLLECTION = "chats";

export function getChatId(
  userAId: string,
  userBId: string
): string {
  return [userAId, userBId].sort().join("_");
}

export async function getChat(
  chatId: string
): Promise<Chat | null> {
  const snapshot = await getDoc(
    doc(db, CHATS_COLLECTION, chatId)
  );

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data() as Chat;
}

export async function chatExists(
  otherUserId: string
): Promise<boolean> {
  const uid = getAuth().currentUser!.uid;

  const chatId = getChatId(uid, otherUserId);

  const snapshot = await getDoc(
    doc(db, CHATS_COLLECTION, chatId)
  );

  return snapshot.exists();
}

export async function sendChatRequest(
  receiverId: string,
  firstMessage: string
): Promise<string> {
  const senderId = getAuth().currentUser!.uid;

  const chatId = getChatId(senderId, receiverId);

  await runTransaction(db, async (transaction) => {
    const chatRef = doc(db, CHATS_COLLECTION, chatId);

    const chatSnapshot = await transaction.get(chatRef);

    if (chatSnapshot.exists()) {
      throw new Error("Chat already exists.");
    }

    transaction.set(chatRef, {
      id: chatId,

      members: [senderId, receiverId],

      state: "request",

      requestReceiverId: receiverId,

      lastMessage: firstMessage,
      lastMessageSenderId: senderId,
      lastMessageAt: serverTimestamp(),

      unreadCounts: {
        [senderId]: 0,
        [receiverId]: 1,
      },

      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  return chatId;
}

export async function acceptChatRequest(
  chatId: string
): Promise<void> {
  await updateDoc(
    doc(db, CHATS_COLLECTION, chatId),
    {
      state: "active",
      requestReceiverId: null,
      updatedAt: serverTimestamp(),
    }
  );
}

export async function declineChatRequest(
  chatId: string
): Promise<void> {
  await deleteDoc(
    doc(db, CHATS_COLLECTION, chatId)
  );
}

export async function cancelChatRequest(
  chatId: string
): Promise<void> {
  await deleteDoc(
    doc(db, CHATS_COLLECTION, chatId)
  );
}

export async function deleteChat(
  chatId: string
): Promise<void> {
  await deleteDoc(
    doc(db, CHATS_COLLECTION, chatId)
  );
}

export async function getChats(): Promise<Chat[]> {
  const uid = getAuth().currentUser!.uid;

  const snapshot = await getDocs(
    query(
      collection(db, CHATS_COLLECTION),
      where("members", "array-contains", uid),
      where("state", "==", "active"),
      orderBy("lastMessageAt", "desc")
    )
  );

  return snapshot.docs.map(
    (doc) => doc.data() as Chat
  );
}

export async function getChatRequests(): Promise<Chat[]> {
  const uid = getAuth().currentUser!.uid;

  const snapshot = await getDocs(
    query(
      collection(db, CHATS_COLLECTION),
      where("requestReceiverId", "==", uid),
      where("state", "==", "request"),
      orderBy("lastMessageAt", "desc")
    )
  );

  return snapshot.docs.map(
    (doc) => doc.data() as Chat
  );
}

export function listenChats(
  callback: (chats: Chat[]) => void
): Unsubscribe {
  const uid = getAuth().currentUser!.uid;

  return onSnapshot(
    query(
      collection(db, CHATS_COLLECTION),
      where("members", "array-contains", uid),
      where("state", "==", "active"),
      orderBy("lastMessageAt", "desc")
    ),
    (snapshot) => {
      callback(
        snapshot.docs.map(
          (doc) => doc.data() as Chat
        )
      );
    }
  );
}

export function listenChatRequests(
  callback: (requests: Chat[]) => void
): Unsubscribe {
  const uid = getAuth().currentUser!.uid;

  return onSnapshot(
    query(
      collection(db, CHATS_COLLECTION),
      where("requestReceiverId", "==", uid),
      where("state", "==", "request"),
      orderBy("lastMessageAt", "desc")
    ),
    (snapshot) => {
      callback(
        snapshot.docs.map(
          (doc) => doc.data() as Chat
        )
      );
    }
  );
}