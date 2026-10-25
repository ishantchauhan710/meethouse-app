import { getAuth } from "@react-native-firebase/auth";
import {
    collection,
    doc,
    getDocs,
    getFirestore,
    limit,
    onSnapshot,
    orderBy,
    query,
    startAfter,
    where
} from "@react-native-firebase/firestore";

import { userRepository } from "@/src/repository";

import { useChatStore } from "@/src/store/chat";
import { useChatRequestStore } from "@/src/store/chatRequest";
import { useMessageStore } from "@/src/store/message";
import { useProfileVisitStore } from "@/src/store/profileVisit";

import {
    Chat,
    ChatRequest,
    Message,
    ProfileVisit,
    User,
} from "@/src/types/db";

import { useUserStore } from "../store/user";
import { CHATS_COLLECTION } from "./db/chat";
import { CHAT_REQUESTS_COLLECTION } from "./db/chatrequest";
import { MESSAGES_SUBCOLLECTION } from "./db/message";
import { USERS_COLLECTION } from "./db/user";

const db = getFirestore();

const PROFILE_VISITS_COLLECTION = "profileVisits";

let chatsUnsubscribe:
    | (() => void)
    | undefined;

let requestsUnsubscribe:
    | (() => void)
    | undefined;

let profileVisitsUnsubscribe:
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

    const unsubscribeUser = onSnapshot(
        doc(db, USERS_COLLECTION, uid),
        async snapshot => {
            if (!snapshot.exists()) return;

            const user =
                snapshot.data() as User;

            const blockedUserIds =
                user.blockedUserIds ?? [];

            useUserStore
                .getState()
                .updateUser({
                    blockedUserIds,
                });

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
        const requests = [
            ...received,
            ...sent,
        ];

        if (requests.length === 0) {
            useChatRequestStore
                .getState()
                .setRequests([]);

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

export function listenProfileVisits() {
    const uid = getAuth().currentUser?.uid;

    if (!uid) {
        console.log(
            "[Realtime] Cannot listen to profile views: no user"
        );
        return;
    }

    console.log(
        "[Realtime] Listening to profile views..."
    );

    const profileVisitsQuery = query(
        collection(
            db,
            PROFILE_VISITS_COLLECTION
        ),
        where(
            "profileOwnerId",
            "==",
            uid
        ),
        orderBy(
            "lastVisitedAt",
            "desc"
        )
    );

    profileVisitsUnsubscribe = onSnapshot(
        profileVisitsQuery,
        async snapshot => {
            console.log(
                `[Realtime] Profile views updated • ${snapshot.size} views`
            );

            const profileVisits =
                snapshot.docs.map(
                    doc =>
                        doc.data() as ProfileVisit
                );

            if (profileVisits.length === 0) {
                useProfileVisitStore
                    .getState()
                    .setProfileVisits([]);

                return;
            }

            // Get all users who viewed the profile
            const visitorIds = [
                ...new Set(
                    profileVisits.map(
                        visit =>
                            visit.visitorId
                    )
                ),
            ];

            const users =
                await userRepository.getUsersByIds(
                    visitorIds
                );

            // Attach the User object to each visit
            const populatedProfileVisits =
                profileVisits.map(
                    visit => ({
                        ...visit,
                        visitor:
                            users.get(
                                visit.visitorId
                            ),
                    })
                );

            useProfileVisitStore
                .getState()
                .setProfileVisits(
                    populatedProfileVisits
                );
        },
        error => {
            console.error(
                "[Realtime] Profile views listener failed",
                error
            );
        }
    );
}


export const MESSAGE_LIMIT = 10;

export function listenMessages(chatId: string) {
    if (messageListeners.has(chatId)) {
        return messageListeners.get(chatId)!;
    }

    const messagesRef = collection(db, CHATS_COLLECTION, chatId, MESSAGES_SUBCOLLECTION);
    
    // 1. Query latest messages in descending order (newest first)
    const q = query(messagesRef, orderBy("createdAt", "desc"), limit(MESSAGE_LIMIT));

    const unsubscribe = onSnapshot(q, (snapshot) => {
        // 2. Reverse snapshot docs so they render chronologically (oldest -> newest) in the UI
        const fetchedMessages = snapshot.docs.map(doc => doc.data() as Message).reverse();
        
        // The last document in a descending query is the oldest among the fetched batch
        const lastDoc = snapshot.docs[snapshot.docs.length - 1] || null;

        useMessageStore.setState((state) => ({
            messages: { ...state.messages, [chatId]: fetchedMessages },
            lastVisible: { ...state.lastVisible, [chatId]: lastDoc },
            hasMore: { ...state.hasMore, [chatId]: snapshot.docs.length === MESSAGE_LIMIT }
        }));
    });

    messageListeners.set(chatId, unsubscribe);
    return unsubscribe;
}

export async function loadMoreMessages(chatId: string) {
    const store = useMessageStore.getState();
    const lastDoc = store.lastVisible[chatId];
    const hasMore = store.hasMore[chatId];

    if (!hasMore || !lastDoc) return;

    const messagesRef = collection(db, CHATS_COLLECTION, chatId, MESSAGES_SUBCOLLECTION);

    // 3. Query older messages starting AFTER the oldest document we currently have
    const q = query(
        messagesRef,
        orderBy("createdAt", "desc"),
        startAfter(lastDoc),
        limit(MESSAGE_LIMIT)
    );

    const snapshot = await getDocs(q);
    
    const olderMessages = snapshot.docs.map(doc => doc.data() as Message).reverse();
    const newLastDoc = snapshot.docs[snapshot.docs.length - 1] || null;
    const stillHasMore = snapshot.docs.length === MESSAGE_LIMIT;

    store.prependMessages(chatId, olderMessages, newLastDoc, stillHasMore);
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
    listenProfileVisits();
}

export function stop() {
    console.log(
        "[Realtime] Stopping..."
    );

    chatsUnsubscribe?.();
    requestsUnsubscribe?.();
    profileVisitsUnsubscribe?.();

    chatsUnsubscribe = undefined;
    requestsUnsubscribe = undefined;
    profileVisitsUnsubscribe = undefined;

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

    useProfileVisitStore
        .getState()
        .clear();

    useMessageStore
        .getState()
        .clear();

    console.log(
        "[Realtime] Stopped"
    );
}