// services/messageService.ts

import { getAuth } from "@react-native-firebase/auth";
import {
    collection,
    doc,
    getDocs,
    getFirestore,
    increment,
    limit,
    onSnapshot,
    orderBy,
    query,
    runTransaction,
    serverTimestamp,
    startAfter,
    Timestamp,
    Unsubscribe,
} from "@react-native-firebase/firestore";

import { Chat, Message } from "../types/db";

const db = getFirestore();

const CHATS_COLLECTION = "chats";
const MESSAGES_COLLECTION = "messages";


export async function sendMessage(
    chatId: string,
    text: string
): Promise<void> {
    const senderId = getAuth().currentUser!.uid;

    const chatRef = doc(db, CHATS_COLLECTION, chatId);

    const messageRef = doc(
        collection(chatRef, MESSAGES_COLLECTION)
    );

    await runTransaction(db, async (transaction) => {
        const chatSnapshot = await transaction.get(chatRef);

        if (!chatSnapshot.exists()) {
            throw new Error("Chat not found.");
        }

        const chat = chatSnapshot.data() as Chat;

        if (chat.state !== "active") {
            throw new Error("Chat request has not been accepted.");
        }

        const receiverId = chat.members.find(
            (id) => id !== senderId
        )!;

        transaction.set(messageRef, {
            id: messageRef.id,
            senderId,
            type: "text",
            text,
            seenBy: [senderId],
            createdAt: serverTimestamp(),
        });

        transaction.update(chatRef, {
            lastMessage: text,
            lastMessageSenderId: senderId,
            lastMessageAt: serverTimestamp(),
            updatedAt: serverTimestamp(),

            [`unreadCounts.${receiverId}`]: increment(1),
        });
    });
}

export async function getMessages(
    chatId: string,
    pageSize = 30
): Promise<Message[]> {
    const snapshot = await getDocs(
        query(
            collection(
                db,
                CHATS_COLLECTION,
                chatId,
                MESSAGES_COLLECTION
            ),
            orderBy("createdAt", "desc"),
            limit(pageSize)
        )
    );

    return snapshot.docs.map(
        (doc) => doc.data() as Message
    );
}

export async function getMoreMessages(
    chatId: string,
    lastMessage: Message,
    pageSize = 30
): Promise<Message[]> {
    const snapshot = await getDocs(
        query(
            collection(
                db,
                CHATS_COLLECTION,
                chatId,
                MESSAGES_COLLECTION
            ),
            orderBy("createdAt", "desc"),
            startAfter(lastMessage.createdAt as Timestamp),
            limit(pageSize)
        )
    );

    return snapshot.docs.map(
        (doc) => doc.data() as Message
    );
}

export async function listenMessages(
    chatId: string,
    callback: (messages: Message[]) => void
): Unsubscribe {
    return onSnapshot(
        query(
            collection(
                db,
                CHATS_COLLECTION,
                chatId,
                MESSAGES_COLLECTION
            ),
            orderBy("createdAt")
        ),
        (snapshot) => {
            callback(
                snapshot.docs.map(
                    (doc) => doc.data() as Message
                )
            );
        }
    );
}

export async function markChatAsRead(
    chatId: string
): Promise<void> {
    const uid = getAuth().currentUser!.uid;

    const chatRef = doc(db, CHATS_COLLECTION, chatId);

    const messagesSnapshot = await getDocs(
        query(
            collection(
                db,
                CHATS_COLLECTION,
                chatId,
                MESSAGES_COLLECTION
            ),
            orderBy("createdAt", "desc"),
            limit(100)
        )
    );

    await runTransaction(db, async (transaction) => {
        transaction.update(chatRef, {
            [`unreadCounts.${uid}`]: 0,
        });

        messagesSnapshot.docs.forEach((messageDoc) => {
            const message = messageDoc.data() as Message;

            if (!message.seenBy.includes(uid)) {
                transaction.update(messageDoc.ref, {
                    seenBy: [...message.seenBy, uid],
                });
            }
        });
    });
}
