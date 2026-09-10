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
    where,
} from "@react-native-firebase/firestore";

import { userRepository } from "@/src/repository";
import { Chat } from "../../types/db";

const db = getFirestore();

export const CHATS_COLLECTION = "chats";

export function getChatId(
    user1Id: string,
    user2Id: string
): string {
    return [user1Id, user2Id].sort().join("_");
}

export async function createChat(
    chat: Omit<Chat, "id" | "createdAt" | "updatedAt">
): Promise<Chat> {
    const members = [...chat.members].sort();

    const id = getChatId(
        members[0],
        members[1]
    );

    const newChat: Chat = {
        ...chat,
        id,

        // Ensure every member starts with 0 unread
        unreadCounts: members.reduce(
            (acc, memberId) => {
                acc[memberId] = 0;
                return acc;
            },
            {} as Record<string, number>
        ),

        // No messages yet
        lastMessage: "",
        lastMessageSenderId: "",
    };

    await setDoc(
        doc(db, CHATS_COLLECTION, id),
        {
            ...newChat,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        }
    );

    return newChat;
}

export async function getChats(): Promise<Chat[]> {
    const uid = getAuth().currentUser!.uid;

    const snapshot = await getDocs(
        query(
            collection(db, CHATS_COLLECTION),
            where("members", "array-contains", uid),
            orderBy("updatedAt", "desc")
        )
    );

    const chats = snapshot.docs.map(
        doc => doc.data() as Chat
    );

    // Filter blocked users
    const currentUser =
        await userRepository.getUser(uid);

    const blockedUserIds =
        currentUser?.blockedUserIds ?? [];

    const filteredChats = chats.filter(chat => {
        const otherUserId = chat.members.find(
            id => id !== uid
        );

        return (
            otherUserId &&
            !blockedUserIds.includes(otherUserId)
        );
    });

    const otherUserIds = filteredChats.map(
        chat =>
            chat.members.find(
                id => id !== uid
            )!
    );

    const users =
        await userRepository.getUsersByIds(
            otherUserIds
        );

    return filteredChats.map(chat => {
        const otherUserId =
            chat.members.find(
                id => id !== uid
            )!;

        return {
            ...chat,
            otherUser:
                users.get(otherUserId),
        };
    });
}

export async function updateChat(
    id: string,
    data: Partial<
        Omit<
            Chat,
            | "id"
            | "createdAt"
            | "updatedAt"
        >
    >
): Promise<void> {
    const payload = Object.fromEntries(
        Object.entries(data).filter(
            ([, value]) =>
                value !== undefined
        )
    );

    await updateDoc(
        doc(db, CHATS_COLLECTION, id),
        {
            ...payload,
            updatedAt: serverTimestamp(),
        }
    );
}

export async function deleteChat(
    id: string
): Promise<void> {
    await deleteDoc(
        doc(db, CHATS_COLLECTION, id)
    );
}

export async function setTyping(
    chatId: string,
    typing: boolean
) {
    const uid = getAuth().currentUser!.uid;

    await updateDoc(
        doc(db, CHATS_COLLECTION, chatId),
        {
            [`typing.${uid}`]: typing,
        }
    );
}