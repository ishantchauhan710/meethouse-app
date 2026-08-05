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

export const CHATS_COLLECTION = "chats";

export function getChatId(user1Id: string, user2Id: string): string {
    return [user1Id, user2Id].sort().join("_");
}

export async function createChat(
    chat: Omit<Chat, "id" | "createdAt" | "updatedAt">
): Promise<Chat> {
    const id = [...chat.members].sort().join("_");

    const newChat: Chat = {
        ...chat,
        id,
    };

    await setDoc(doc(db, CHATS_COLLECTION, id), {
        ...newChat,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastMessageAt: serverTimestamp(),
    });

    return newChat;
}

export async function getChats(): Promise<Chat[]> {
    const uid = getAuth().currentUser!.uid;

    console.log("uid", uid);

    const snapshot = await getDocs(
        query(
            collection(db, CHATS_COLLECTION),
            where("members", "array-contains", uid),
            orderBy("lastMessageAt", "desc")
        )
    );

    console.log("docs", snapshot.size);

    snapshot.forEach((doc) => {
        console.log(doc.id, doc.data());
    });

    const chats = snapshot.docs.map(
        (doc) => doc.data() as Chat
    );

    const otherUserIds = chats.map(
        (chat) => chat.members.find((id) => id !== uid)!
    );

    const users = await userRepository.getUsersByIds(
        otherUserIds
    );

    const chatsWihUsers = chats.map((chat) => {
        const otherUserId = chat.members.find(
            (id) => id !== uid
        )!;

        return {
            ...chat,
            otherUser: users.get(otherUserId),
        };
    });

    console.log("chats", chatsWihUsers);
    return chatsWihUsers;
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

