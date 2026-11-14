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

import { userRepository } from "@/src/repository";
import { useUserStore } from "@/src/store/user";
import { verifyPremium } from "@/src/util/premium";
import { ChatRequest, User } from "../../types/db";
import { CHATS_COLLECTION, getChatId } from "./chat";
import { MESSAGES_SUBCOLLECTION } from "./message";
import { USERS_COLLECTION } from "./user";

const db = getFirestore();

export const CHAT_REQUESTS_COLLECTION = "chat_requests";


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

    const userRef = doc(db, USERS_COLLECTION, senderId);
    const requestRef = doc(collection(db, CHAT_REQUESTS_COLLECTION));

    const request: ChatRequest = {
        id: requestRef.id,
        senderId,
        receiverId,
        message,
        status: "pending",
    };

    let updatedCount = 0;
    let maxRequests = 5;
    let nextReset = new Date();

    await runTransaction(db, async (transaction) => {
        // Check for existing pending requests in both directions.
        const requestsRef = collection(db, CHAT_REQUESTS_COLLECTION);

        const [sentSnap, receivedSnap, userSnap] = await Promise.all([
            getDocs(query(
                requestsRef,
                where("senderId", "==", senderId),
                where("receiverId", "==", receiverId),
                where("status", "==", "pending")
            )),
            getDocs(query(
                requestsRef,
                where("senderId", "==", receiverId),
                where("receiverId", "==", senderId),
                where("status", "==", "pending")
            )),
            transaction.get(userRef),
        ]);

        if (!sentSnap.empty || !receivedSnap.empty) {
            throw new Error(
                "A pending chat request already exists between you and this user."
            );
        }

        if (!userSnap.exists()) {
            throw new Error("User not found.");
        }

        const user = userSnap.data() as User;
        const now = new Date();

        maxRequests = user.maxRequestsPerDay ?? 5;

        const resetAt = user.resetLimitsOn?.toDate();
        const shouldReset = !resetAt || now >= resetAt;

        const currentCount = shouldReset
            ? 0
            : (user.requestsSentCount ?? 0);

        if (currentCount >= maxRequests && !(user.hasPremium) && !shouldReset) {
            verifyPremium();
            return;
        }

        nextReset = shouldReset
            ? new Date(now)
            : new Date(resetAt!);

        if (shouldReset) {
            nextReset.setDate(nextReset.getDate() + 1);
            nextReset.setHours(0, 0, 0, 0);
        }

        updatedCount = currentCount + 1;

        transaction.update(userRef, {
            maxRequestsPerDay: maxRequests,
            requestsSentCount: updatedCount,
            resetLimitsOn: Timestamp.fromDate(nextReset),
            updatedAt: serverTimestamp(),
        });

        transaction.set(requestRef, {
            ...request,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
    });

    useUserStore.getState().updateUser({
        maxRequestsPerDay: maxRequests,
        requestsSentCount: updatedCount,
        resetLimitsOn: Timestamp.fromDate(nextReset),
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

