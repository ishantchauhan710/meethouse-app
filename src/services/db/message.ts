import { getAuth } from "@react-native-firebase/auth";
import {
    collection,
    deleteDoc,
    doc,
    getDocs,
    getFirestore,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
} from "@react-native-firebase/firestore";

import { Message } from "../../types/db";

const db = getFirestore();

const CHATS_COLLECTION = "chats";
const MESSAGES_SUBCOLLECTION = "messages";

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

    const newMessage: Message = {
        ...message,
        id: messageRef.id,
    };

    await Promise.all([
        setDoc(messageRef, {
            ...newMessage,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        }),

        updateDoc(
            doc(db, CHATS_COLLECTION, chatId),
            {
                lastMessage: message.text ?? "",
                lastMessageSenderId:
                    message.senderId,
                lastMessageAt:
                    serverTimestamp(),
                updatedAt:
                    serverTimestamp(),
            }
        ),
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
                !message.seen &&
                message.senderId !== uid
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
    await updateDoc(
        getMessageDocument(chatId, id),
        {
            seen: true,
            updatedAt: serverTimestamp(),
        }
    );
}

export async function deleteMessage(
    chatId: string,
    id: string
): Promise<void> {
    await deleteDoc(
        getMessageDocument(chatId, id)
    );
}