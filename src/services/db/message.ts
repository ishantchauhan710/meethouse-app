import { getAuth } from "@react-native-firebase/auth";
import {
    arrayUnion,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    getFirestore,
    increment,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
} from "@react-native-firebase/firestore";

import { useMessageStore } from "@/src/store/message";
import { Message } from "../../types/db";
import { CHATS_COLLECTION } from "./chat";

const db = getFirestore();

export const MESSAGES_SUBCOLLECTION = "messages";

function getMessagesCollection(chatId: string) {
    return collection(
        db,
        CHATS_COLLECTION,
        chatId,
        MESSAGES_SUBCOLLECTION
    );
}

function getMessageDocument(
    chatId: string,
    messageId: string
) {
    return doc(
        db,
        CHATS_COLLECTION,
        chatId,
        MESSAGES_SUBCOLLECTION,
        messageId
    );
}

export async function createMessage(
    chatId: string,
    message: Omit<Message, "id" | "createdAt" | "updatedAt">
): Promise<Message> {
    const messageRef = doc(
        getMessagesCollection(chatId)
    );

    const chatRef = doc(
        db,
        CHATS_COLLECTION,
        chatId
    );

    const chatSnap = await getDoc(chatRef);

    if (!chatSnap.exists()) {
        throw new Error("Chat not found.");
    }

    const chat = chatSnap.data();

    const senderId = message.senderId;

    const receiverId = chat.members.find(
        (id: string) => id !== senderId
    );

    const newMessage: Message = {
        ...message,
        id: messageRef.id,
        seenBy: [senderId],
    };

    await Promise.all([
        setDoc(messageRef, {
            ...newMessage,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        }),

        updateDoc(chatRef, {
            lastMessage: message.text ?? "",
            lastMessageSenderId: senderId,
            lastMessageAt: serverTimestamp(),
            [`unreadCounts.${senderId}`]: 0,
            ...(receiverId && {
                [`unreadCounts.${receiverId}`]:
                    increment(1),
            }),
            updatedAt: serverTimestamp(),
        }),
    ]);

    return newMessage;
}

export async function getMessages(
    chatId: string
): Promise<Message[]> {
    const snapshot = await getDocs(
        query(
            getMessagesCollection(chatId),
            orderBy("createdAt", "asc")
        )
    );

    return snapshot.docs.map(
        doc => doc.data() as Message
    );
}

export async function getUnreadMessages(
    chatId: string
): Promise<Message[]> {
    const uid = getAuth().currentUser!.uid;

    const snapshot = await getDocs(
        query(
            getMessagesCollection(chatId),
            orderBy("createdAt", "asc")
        )
    );

    return snapshot.docs
        .map(doc => doc.data() as Message)
        .filter(
            message =>
                message.senderId !== uid &&
                !message.seenBy.includes(uid)
        );
}

export async function updateMessage(
    chatId: string,
    id: string,
    data: Partial<
        Omit<
            Message,
            | "id"
            | "senderId"
            | "createdAt"
            | "updatedAt"
        >
    >
): Promise<void> {
    const payload = Object.fromEntries(
        Object.entries(data).filter(
            ([, value]) => value !== undefined
        )
    );

    await updateDoc(
        getMessageDocument(chatId, id),
        {
            ...payload,
            updatedAt: serverTimestamp(),
        }
    );
}

export async function markMessageSeen(
    chatId: string,
    id: string
): Promise<void> {
    const uid = getAuth().currentUser!.uid;

    await Promise.all([
        updateDoc(
            getMessageDocument(chatId, id),
            {
                seenBy: arrayUnion(uid),
                updatedAt: serverTimestamp(),
            }
        ),

        updateDoc(
            doc(db, CHATS_COLLECTION, chatId),
            {
                [`unreadCounts.${uid}`]: 0,
                updatedAt: serverTimestamp(),
            }
        ),
    ]);
}

export async function markAllMessagesSeen(
    chatId: string
): Promise<void> {
    const uid = getAuth().currentUser?.uid;
    if (!uid) return;

    const unread = await getUnreadMessages(chatId);

    await Promise.all([
        ...unread.map(async message => {
            await updateDoc(
                getMessageDocument(chatId, message.id),
                {
                    seenBy: arrayUnion(uid),
                }
            );

            useMessageStore
                .getState()
                .updateSeenBy(chatId, message.id, uid);
        }),

        updateDoc(
            doc(db, CHATS_COLLECTION, chatId),
            {
                [`unreadCounts.${uid}`]: 0,
            }
        ),
    ]);
}

export async function deleteMessage(
    chatId: string,
    id: string
): Promise<void> {
    await deleteDoc(
        getMessageDocument(chatId, id)
    );
}