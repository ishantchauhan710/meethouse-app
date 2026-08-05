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
    where
} from "@react-native-firebase/firestore";

import { userRepository } from "@/src/repository";
import { Chat } from "../../types/db";

const db = getFirestore();

const CHATS_COLLECTION = "chats";

export function getChatId(user1Id: string, user2Id: string): string {
    return [user1Id, user2Id].sort().join("_");
}

export async function createChat(
    chat: Omit<Chat, "id" | "createdAt" | "updatedAt">
): Promise<Chat> {
    const id = getChatId(chat.user1Id, chat.user2Id);

    const newChat: Chat = {
        ...chat,
        id,
    };

    await setDoc(doc(db, CHATS_COLLECTION, id), {
        ...newChat,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });

    return newChat;
}

export async function getChats(): Promise<Chat[]> {
    const uid = getAuth().currentUser!.uid;

    const snapshot = await getDocs(
        query(
            collection(db, CHATS_COLLECTION),
            where("user1Id", "==", uid),
            orderBy("lastMessageAt", "desc")
        )
    );

    const snapshot2 = await getDocs(
        query(
            collection(db, CHATS_COLLECTION),
            where("user2Id", "==", uid),
            orderBy("lastMessageAt", "desc")
        )
    );

    const chats = [
        ...snapshot.docs,
        ...snapshot2.docs,
    ].map((doc) => doc.data() as Chat);

    const otherUserIds = chats.map((chat) =>
        chat.user1Id === uid
            ? chat.user2Id
            : chat.user1Id
    );

    const users =
        await userRepository.getUsersByIds(
            otherUserIds
        );

    return chats
        .map((chat) => {
            const otherUserId =
                chat.user1Id === uid
                    ? chat.user2Id
                    : chat.user1Id;

            return {
                ...chat,
                otherUser: users.get(otherUserId),
            };
        })
        .sort((a, b) => {
            const ta =
                a.lastMessageAt?.toMillis() ?? 0;
            const tb =
                b.lastMessageAt?.toMillis() ?? 0;

            return tb - ta;
        });
}

export async function updateChat(
    id: string,
    data: Partial<
        Omit<
            Chat,
            | "id"
            | "user1Id"
            | "user2Id"
            | "createdAt"
            | "updatedAt"
        >
    >
): Promise<void> {
    await updateDoc(doc(db, CHATS_COLLECTION, id), {
        ...data,
        updatedAt: serverTimestamp(),
    });
}

export async function deleteChat(
    id: string
): Promise<void> {
    await deleteDoc(doc(db, CHATS_COLLECTION, id));
}

