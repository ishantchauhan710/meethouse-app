import { getAuth } from "@react-native-firebase/auth";
import {
    collection,
    doc,
    getFirestore,
    onSnapshot,
    orderBy,
    query,
    where,
} from "@react-native-firebase/firestore";

import { userRepository } from "@/src/repository";

import { useChatStore } from "@/src/store/chat";
import { useChatRequestStore } from "@/src/store/chatRequest";
import { useMessageStore } from "@/src/store/message";

import {
    Chat,
    ChatRequest,
    Message,
    User,
} from "@/src/types/db";

import { useUserStore } from "../store/user";
import { CHATS_COLLECTION } from "./db/chat";
import { CHAT_REQUESTS_COLLECTION } from "./db/chatrequest";
import { MESSAGES_SUBCOLLECTION } from "./db/message";
import { USERS_COLLECTION } from "./db/user";

const db = getFirestore();

let chatsUnsubscribe:
    | (() => void)
    | undefined;

let requestsUnsubscribe:
    | (() => void)
    | undefined;

const messageListeners = new Map<
    string,
    () => void
>();

export function listenChats() {
    const uid = getAuth().currentUser!.uid;

    console.log(
        "[Realtime] Listening to chats..."
    );

    let latestChats: Chat[] = [];

    // Apply current blocked list to chats
    const updateChatStore = async (
        blockedUserIds: string[]
    ) => {
        const chats = latestChats.filter(chat => {
            const otherUserId =
                chat.members.find(
                    id => id !== uid
                );

            return (
                otherUserId !== undefined &&
                !blockedUserIds.includes(otherUserId)
            );
        });

        const otherUserIds = chats.map(
            chat =>
                chat.members.find(
                    id => id !== uid
                )!
        );

        const users =
            await userRepository.getUsersByIds(
                otherUserIds
            );

        useChatStore
            .getState()
            .setChats(
                chats.map(chat => {
                    const otherUserId =
                        chat.members.find(
                            id => id !== uid
                        )!;

                    return {
                        ...chat,
                        otherUser:
                            users.get(otherUserId),
                    };
                })
            );
    };

    // Listen to chats
    const unsubscribeChats = onSnapshot(
        query(
            collection(db, CHATS_COLLECTION),
            where(
                "members",
                "array-contains",
                uid
            ),
            orderBy(
                "updatedAt",
                "desc"
            )
        ),
        async snapshot => {
            console.log(
                `[Realtime] Chats updated • ${snapshot.size} chats`
            );

            latestChats = snapshot.docs.map(
                doc => doc.data() as Chat
            );

            const blockedUserIds =
                useUserStore
                    .getState()
                    .user
                    ?.blockedUserIds ?? [];

            await updateChatStore(
                blockedUserIds
            );
        },
        error => {
            console.error(
                "[Realtime] Chats listener failed",
                error
            );
        }
    );

    // Listen to current user's blocked list
    const unsubscribeUser = onSnapshot(
        doc(db, USERS_COLLECTION, uid),
        async snapshot => {
            if (!snapshot.exists()) return;

            const user =
                snapshot.data() as User;

            const blockedUserIds =
                user.blockedUserIds ?? [];

            console.log(
                "[Realtime] Block list updated",
                blockedUserIds
            );

            // Keep UserStore in sync
            useUserStore
                .getState()
                .updateUser({
                    blockedUserIds,
                });

            // Re-filter existing chats
            await updateChatStore(
                blockedUserIds
            );
        },
        error => {
            console.error(
                "[Realtime] User listener failed",
                error
            );
        }
    );

    // Store both listeners in one unsubscribe
    chatsUnsubscribe = () => {
        unsubscribeChats();
        unsubscribeUser();
    };
}

export function listenRequests() {
    const uid = getAuth().currentUser!.uid;

    console.log(
        "[Realtime] Listening to chat requests..."
    );

    const receivedQuery = query(
        collection(
            db,
            CHAT_REQUESTS_COLLECTION
        ),
        where("receiverId", "==", uid),
        orderBy("createdAt", "desc")
    );

    const sentQuery = query(
        collection(
            db,
            CHAT_REQUESTS_COLLECTION
        ),
        where("senderId", "==", uid),
        orderBy("createdAt", "desc")
    );

    let received: ChatRequest[] = [];
    let sent: ChatRequest[] = [];

    async function update() {
        const requests = [...received, ...sent];

        if (requests.length === 0) {
            useChatRequestStore.getState().setRequests([]);
            return;
        }

        const userIds = [
            ...new Set(
                requests.flatMap(request => [
                    request.senderId,
                    request.receiverId,
                ])
            ),
        ];

        const users =
            await userRepository.getUsersByIds(
                userIds
            );

        useChatRequestStore
            .getState()
            .setRequests(
                requests.map(request => ({
                    ...request,
                    sender: users.get(
                        request.senderId
                    ),
                    receiver: users.get(
                        request.receiverId
                    ),
                }))
            );
    }

    const unsubReceived = onSnapshot(
        receivedQuery,
        async snapshot => {
            if (!snapshot) return;

            console.log(
                `[Realtime] Received requests • ${snapshot.size}`
            );

            received = snapshot.docs.map(
                doc =>
                    doc.data() as ChatRequest
            );

            await update();
        },
        error => {
            console.error(
                "[Realtime] Received requests listener failed",
                error
            );
        }
    );

    const unsubSent = onSnapshot(
        sentQuery,
        async snapshot => {
            if (!snapshot) return;

            console.log(
                `[Realtime] Sent requests • ${snapshot.size}`
            );

            sent = snapshot.docs.map(
                doc =>
                    doc.data() as ChatRequest
            );

            await update();
        },
        error => {
            console.error(
                "[Realtime] Sent requests listener failed",
                error
            );
        }
    );

    requestsUnsubscribe = () => {
        unsubReceived();
        unsubSent();
    };
}

export function listenMessages(
    chatId: string
) {
    if (
        messageListeners.has(chatId)
    ) {
        return messageListeners.get(
            chatId
        )!;
    }

    const unsubscribe =
        onSnapshot(
            query(
                collection(
                    db,
                    CHATS_COLLECTION,
                    chatId,
                    MESSAGES_SUBCOLLECTION
                ),
                orderBy(
                    "createdAt",
                    "asc"
                )
            ),
            snapshot => {
                useMessageStore
                    .getState()
                    .setMessages(
                        chatId,
                        snapshot.docs.map(
                            doc =>
                                doc.data() as Message
                        )
                    );
            }
        );

    messageListeners.set(
        chatId,
        unsubscribe
    );

    return unsubscribe;
}

export function stopListeningMessages(
    chatId: string
) {
    console.log(
        `[Realtime] Stop listening to messages (${chatId})`
    );

    messageListeners
        .get(chatId)
        ?.();

    messageListeners.delete(
        chatId
    );

    useMessageStore
        .getState()
        .clearChat(chatId);
}

export function start() {
    console.log(
        "[Realtime] Starting..."
    );

    stop();

    listenChats();
    listenRequests();
}

export function stop() {
    console.log(
        "[Realtime] Stopping..."
    );

    chatsUnsubscribe?.();
    requestsUnsubscribe?.();

    chatsUnsubscribe = undefined;
    requestsUnsubscribe = undefined;

    messageListeners.forEach(
        unsubscribe => unsubscribe()
    );

    messageListeners.clear();

    useChatStore
        .getState()
        .clear();

    useChatRequestStore
        .getState()
        .clear();

    useMessageStore
        .getState()
        .clear();

    console.log(
        "[Realtime] Stopped"
    );
}

