import { getAuth } from "@react-native-firebase/auth";
import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    getFirestore,
    query,
    runTransaction,
    serverTimestamp,
    Timestamp,
    updateDoc,
    where
} from "@react-native-firebase/firestore";
import { httpsCallable } from "@react-native-firebase/functions";

import { userRepository } from "@/src/repository";
import { useUserStore } from "@/src/store/user";
import { verifyPremium } from "@/src/util/premium";
import { ChatRequest, ChatRequestStatus } from "../../types/db";
import { CHATS_COLLECTION, getChatId } from "./chat";
import { cloudFunctions } from "./functions";
import { MESSAGES_SUBCOLLECTION } from "./message";

const db = getFirestore();

export const CHAT_REQUESTS_COLLECTION = "chat_requests";

// Sends a chat request through the server callable, which runs
// the block check and the daily-limit check. Local limits update
// only after the server confirms success.
export async function createChatRequest(
    receiverId: string,
    message: string
): Promise<ChatRequest> {
    const senderId = getAuth().currentUser?.uid;

    if (!senderId) {
        throw new Error("You must be logged in to send a chat request.");
    }

    if (senderId === receiverId) {
        throw new Error("You cannot send a chat request to yourself.");
    }

    const callable = httpsCallable<
        { receiverId: string; message: string },
        {
            request: {
                id: string;
                senderId: string;
                receiverId: string;
                message: string;
                status: ChatRequestStatus;
                createdAt: string;
                updatedAt: string;
            };
            counts: {
                maxRequestsPerDay: number;
                requestsSentCount: number;
                resetLimitsOn: string;
            };
        }
    >(cloudFunctions, "sendChatRequest");

    try {
        const result = await callable({ receiverId, message });
        const { request, counts } = result.data;

        // Update Zustand only after the server confirms success.
        useUserStore.getState().updateUser({
            maxRequestsPerDay: counts.maxRequestsPerDay,
            requestsSentCount: counts.requestsSentCount,
            resetLimitsOn: Timestamp.fromDate(
                new Date(counts.resetLimitsOn)
            ),
        });

        return {
            id: request.id,
            senderId: request.senderId,
            receiverId: request.receiverId,
            message: request.message,
            status: request.status,
            createdAt: Timestamp.fromDate(new Date(request.createdAt)),
            updatedAt: Timestamp.fromDate(new Date(request.updatedAt)),
        };
    } catch (error) {
        // Hitting the daily limit sends the user to Premium, but the
        // error still propagates so the caller never treats the
        // request as sent.
        const errorCode = (error as { code?: unknown })?.code;
        const errorMessage = error instanceof Error ? error.message : "";

        if (
            (typeof errorCode === "string" &&
                errorCode.includes("resource-exhausted")) ||
            errorMessage.includes("DAILY_LIMIT_REACHED")
        ) {
            verifyPremium();
        }

        throw error;
    }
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

export async function hasAcceptedChatRequest(
    otherUserId: string
): Promise<boolean> {
    const uid = getAuth().currentUser!.uid;

    if (uid === otherUserId) return true;

    const [sent, received] = await Promise.all([
        getDocs(
            query(
                collection(db, CHAT_REQUESTS_COLLECTION),
                where("senderId", "==", uid),
                where("receiverId", "==", otherUserId),
                where("status", "==", "accepted")
            )
        ),
        getDocs(
            query(
                collection(db, CHAT_REQUESTS_COLLECTION),
                where("senderId", "==", otherUserId),
                where("receiverId", "==", uid),
                where("status", "==", "accepted")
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

        // Only the receiver may accept, checked inside the
        // transaction so the request cannot change underneath.
        const uid = getAuth().currentUser?.uid;

        if (!uid || requestData.receiverId !== uid) {
            throw new Error(
                "Only the receiver can accept this chat request."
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
export type ChatStatus =
    | "conversation"
    | "request_sent"
    | "request_received"
    | "none";

export type ChatStatusResult = {
    status: ChatStatus;
    chatId?: string;
};

const chatStatusCache = new Map<
    string,
    {
        result: ChatStatusResult;
        expiresAt: number;
    }
>();

const CHAT_STATUS_CACHE_TTL = 30_000; // 30 seconds

export async function getChatStatus(
    targetUserId: string
): Promise<ChatStatusResult> {
    const uid = getAuth().currentUser!.uid;
    const cacheKey = `${uid}:${targetUserId}`;

    const cached = chatStatusCache.get(cacheKey);

    if (cached && cached.expiresAt > Date.now()) {
        return cached.result;
    }

    const chatId = getChatId(uid, targetUserId);

    // 1 DB read: conversation is the most definitive state.
    const chatSnap = await getDoc(
        doc(db, CHATS_COLLECTION, chatId)
    );

    let result: ChatStatusResult;

    if (chatSnap.exists()) {
        result = {
            status: "conversation",
            chatId,
        };
    } else {
        // 2 DB reads in parallel only if no conversation exists.
        const [sent, received] = await Promise.all([
            getDocs(
                query(
                    collection(db, CHAT_REQUESTS_COLLECTION),
                    where("senderId", "==", uid),
                    where("receiverId", "==", targetUserId),
                    where("status", "==", "pending")
                )
            ),
            getDocs(
                query(
                    collection(db, CHAT_REQUESTS_COLLECTION),
                    where("senderId", "==", targetUserId),
                    where("receiverId", "==", uid),
                    where("status", "==", "pending")
                )
            ),
        ]);

        if (!sent.empty) {
            result = { status: "request_sent" };
        } else if (!received.empty) {
            result = { status: "request_received" };
        } else {
            result = { status: "none" };
        }
    }

    chatStatusCache.set(cacheKey, {
        result,
        expiresAt: Date.now() + CHAT_STATUS_CACHE_TTL,
    });

    return result;
}

export function invalidateChatStatusCache(
    targetUserId: string
): void {
    const uid = getAuth().currentUser?.uid;

    if (!uid) return;

    chatStatusCache.delete(`${uid}:${targetUserId}`);
}

export function setChatStatusCache(
    targetUserId: string,
    result: ChatStatusResult
): void {
    const uid = getAuth().currentUser?.uid;

    if (!uid) return;

    chatStatusCache.set(`${uid}:${targetUserId}`, {
        result,
        expiresAt: Date.now() + CHAT_STATUS_CACHE_TTL,
    });
}

