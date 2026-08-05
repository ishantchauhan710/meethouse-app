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

export const MESSAGES_COLLECTION = "messages";

function getMessagesCollection(chatId: string) {
    return collection(db, MESSAGES_COLLECTION, chatId, "messages");
}

export async function createMessage(
    chatId: string,
    message: Omit<Message, "id" | "createdAt" | "updatedAt">
): Promise<Message> {
    const messageRef = doc(
        collection(db, MESSAGES_COLLECTION, chatId, "messages")
    );

    const newMessage: Message = {
        ...message,
        id: messageRef.id,
    };

    await setDoc(messageRef, {
        ...newMessage,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });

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
        (doc) => doc.data() as Message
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
        .map((doc) => doc.data() as Message)
        .filter(
            (message) =>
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
            "id" | "senderId" | "createdAt" | "updatedAt"
        >
    >
): Promise<void> {
    await updateDoc(
        doc(
            db,
            MESSAGES_COLLECTION,
            chatId,
            "messages",
            id
        ),
        {
            ...data,
            updatedAt: serverTimestamp(),
        }
    );
}

export async function markMessageSeen(
    chatId: string,
    id: string
): Promise<void> {
    await updateDoc(
        doc(
            db,
            MESSAGES_COLLECTION,
            chatId,
            "messages",
            id
        ),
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
        doc(
            db,
            MESSAGES_COLLECTION,
            chatId,
            "messages",
            id
        )
    );
}