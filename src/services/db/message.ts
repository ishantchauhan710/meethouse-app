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
import { requireSignedInUser } from "./authGuard";
import { CHATS_COLLECTION } from "./chat";

const db = getFirestore();

export const MESSAGES_SUBCOLLECTION = "messages";

// Longest allowed message text. Matches the server validation and
// the Firestore rule so all three reject the same messages.
export const MAX_MESSAGE_LENGTH = 2000;

// Fetches a message and throws unless the caller sent it. The
// action word keeps the edit/delete error messages exact.
async function requireOwnMessage(
    chatId: string,
    messageId: string,
    uid: string,
    action: "edit" | "delete",
): Promise<void> {
    const snapshot = await getDoc(getMessageDocument(chatId, messageId));

    if (!snapshot.exists()) {
        throw new Error("Message not found.");
    }

    if ((snapshot.data() as Message).senderId !== uid) {
        throw new Error(`You can only ${action} your own messages.`);
    }
}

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

// Sends a message. The sender is forced to the signed-in user and
// the text length is capped before anything is written.
export async function createMessage(
    chatId: string,
    message: Omit<Message, "id" | "createdAt" | "updatedAt">
): Promise<Message> {
    const uid = requireSignedInUser().uid;

    if ((message.text ?? "").length > MAX_MESSAGE_LENGTH) {
        throw new Error("Message is too long.");
    }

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

    // The sender is always the signed-in user, never caller input.
    const senderId = uid;

    const receiverId = chat.members.find(
        (id: string) => id !== senderId
    );

    const newMessage: Message = {
        ...message,
        senderId,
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

// Edits a message's text. Only the sender may edit, and only the
// text field changes.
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
    const uid = requireSignedInUser().uid;

    if (data.text !== undefined && data.text.length > MAX_MESSAGE_LENGTH) {
        throw new Error("Message is too long.");
    }

    await requireOwnMessage(chatId, id, uid, "edit");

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

// Deletes a message. Only the sender may delete it.
export async function deleteMessage(
    chatId: string,
    id: string
): Promise<void> {
    const uid = requireSignedInUser().uid;

    await requireOwnMessage(chatId, id, uid, "delete");

    await deleteDoc(
        getMessageDocument(chatId, id)
    );
}