import { getAuth } from "@react-native-firebase/auth";
import {
    collection,
    deleteDoc,
    doc,
    getDocs,
    getFirestore,
    query,
    runTransaction,
    serverTimestamp,
    setDoc,
    updateDoc,
    where,
} from "@react-native-firebase/firestore";

import { userRepository } from "@/src/repository";
import { ChatRequest } from "../../types/db";
import { CHATS_COLLECTION, getChatId } from "./chat";
import { MESSAGES_SUBCOLLECTION } from "./message";

const db = getFirestore();

export const CHAT_REQUESTS_COLLECTION = "chat_requests";

export async function createChatRequest(
    receiverId: string,
    message: string
): Promise<ChatRequest> {
    const senderId = getAuth().currentUser!.uid;

    const requestRef = doc(
        collection(db, CHAT_REQUESTS_COLLECTION)
    );

    const request: ChatRequest = {
        id: requestRef.id,
        senderId,
        receiverId,
        message,
        status: "pending",
    };

    await setDoc(requestRef, {
        ...request,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });

    return request;
}

export async function updateChatRequest(
    id: string,
    data: Partial<
        Omit<
            ChatRequest,
            | "id"
            | "senderId"
            | "receiverId"
            | "createdAt"
            | "updatedAt"
        >
    >
): Promise<void> {
    await updateDoc(
        doc(db, CHAT_REQUESTS_COLLECTION, id),
        {
            ...data,
            updatedAt: serverTimestamp(),
        }
    );
}

export async function deleteChatRequest(
    id: string
): Promise<void> {
    await deleteDoc(
        doc(db, CHAT_REQUESTS_COLLECTION, id)
    );
}

export async function getReceivedChatRequests(): Promise<
    ChatRequest[]
> {
    const uid = getAuth().currentUser!.uid;

    const snapshot = await getDocs(
        query(
            collection(db, CHAT_REQUESTS_COLLECTION),
            where("receiverId", "==", uid),
            where("status", "==", "pending")
        )
    );

    const requests = snapshot.docs.map(
        (doc) => doc.data() as ChatRequest
    );

    const users = await userRepository.getUsersByIds(
        requests.map((request) => request.senderId)
    );

    return requests.map((request) => ({
        ...request,
        sender: users.get(request.senderId),
    }));
}

export async function getSentChatRequests(): Promise<
    ChatRequest[]
> {
    const uid = getAuth().currentUser!.uid;

    const snapshot = await getDocs(
        query(
            collection(db, CHAT_REQUESTS_COLLECTION),
            where("senderId", "==", uid),
            where("status", "==", "pending")
        )
    );

    const requests = snapshot.docs.map(
        (doc) => doc.data() as ChatRequest
    );

    const users = await userRepository.getUsersByIds(
        requests.map((request) => request.receiverId)
    );

    return requests.map((request) => ({
        ...request,
        receiver: users.get(request.receiverId),
    }));
}

export async function hasPendingChatRequest(
    otherUserId: string
): Promise<boolean> {
    const uid = getAuth().currentUser!.uid;

    const [sent, received] = await Promise.all([
        getDocs(
            query(
                collection(db, CHAT_REQUESTS_COLLECTION),
                where("senderId", "==", uid),
                where("receiverId", "==", otherUserId),
                where("status", "==", "pending")
            )
        ),
        getDocs(
            query(
                collection(db, CHAT_REQUESTS_COLLECTION),
                where("senderId", "==", otherUserId),
                where("receiverId", "==", uid),
                where("status", "==", "pending")
            )
        ),
    ]);

    return !sent.empty || !received.empty;
}

export async function acceptChatRequest(
    request: ChatRequest
): Promise<void> {
    await runTransaction(db, async (transaction) => {
        const requestRef = doc(
            db,
            CHAT_REQUESTS_COLLECTION,
            request.id
        );

        const requestSnap =
            await transaction.get(requestRef);

        if (!requestSnap.exists()) {
            throw new Error(
                "Chat request not found."
            );
        }

        const requestData =
            requestSnap.data() as ChatRequest;

        if (requestData.status !== "pending") {
            throw new Error(
                "Chat request has already been processed."
            );
        }

        const chatId = getChatId(
            request.senderId,
            request.receiverId
        );

        const chatRef = doc(
            db,
            CHATS_COLLECTION,
            chatId
        );

        const chatSnap =
            await transaction.get(chatRef);


        const uid = getAuth().currentUser!.uid;

        if (!chatSnap.exists()) {
            transaction.set(chatRef, {
                id: chatId,
                members: [
                    request.senderId,
                    request.receiverId,
                ],
                lastMessage:
                    request.message,
                lastMessageSenderId:
                    request.senderId,
                unreadCounts: {
                    [request.senderId]:
                        1,
                    [request.receiverId]:
                        1,
                },
                createdAt:
                    serverTimestamp(),
                updatedAt:
                    serverTimestamp(),
                lastMessageAt:
                    serverTimestamp(),
            });

            // First message
            const messageRef = doc(
                collection(
                    db,
                    CHATS_COLLECTION,
                    chatId,
                    MESSAGES_SUBCOLLECTION
                )
            );

            transaction.set(messageRef, {
                id: messageRef.id,
                senderId:
                    request.senderId,
                text: request.message,
                seenBy: [],
                createdAt:
                    serverTimestamp(),
                updatedAt:
                    serverTimestamp(),
            });
        }

        transaction.update(requestRef, {
            status: "accepted",
            updatedAt:
                serverTimestamp(),
        });
    });
}