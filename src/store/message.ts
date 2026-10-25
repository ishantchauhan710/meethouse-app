import { create } from "zustand";
import { Message } from "../types/db";

type MessageStore = {
    messages: Record<string, Message[]>;
    // Use 'any' to prevent type collisions between React Native Firebase and Web Firebase SDKs
    lastVisible: Record<string, any>;
    hasMore: Record<string, boolean>;

    setMessages: (
        chatId: string,
        messages: Message[]
    ) => void;

    prependMessages: (
        chatId: string,
        messages: Message[],
        lastDoc: any,
        hasMore: boolean
    ) => void;

    updateSeenBy: (
        chatId: string,
        messageId: string,
        userId: string
    ) => void;

    clearChat: (
        chatId: string
    ) => void;

    clear: () => void;
};

export const useMessageStore =
    create<MessageStore>(set => ({
        messages: {},
        lastVisible: {},
        hasMore: {},

        setMessages: (
            chatId,
            messages
        ) =>
            set(state => {
                const current =
                    state.messages[chatId];

                const same =
                    current &&
                    current.length === messages.length &&
                    current.every((message, index) => {
                        const next = messages[index];

                        return (
                            message.id === next?.id &&
                            message.updatedAt?.seconds ===
                                next?.updatedAt?.seconds &&
                            message.updatedAt?.nanoseconds ===
                                next?.updatedAt?.nanoseconds &&
                            JSON.stringify(message.seenBy ?? []) ===
                                JSON.stringify(next?.seenBy ?? [])
                        );
                    });

                if (same) {
                    return state;
                }

                return {
                    messages: {
                        ...state.messages,
                        [chatId]: messages,
                    },
                };
            }),

        prependMessages: (chatId, messages, lastDoc, hasMore) =>
            set(state => {
                const current = state.messages[chatId] ?? [];
                return {
                    messages: {
                        ...state.messages,
                        [chatId]: [...messages, ...current],
                    },
                    lastVisible: {
                        ...state.lastVisible,
                        [chatId]: lastDoc,
                    },
                    hasMore: {
                        ...state.hasMore,
                        [chatId]: hasMore,
                    },
                };
            }),

        updateSeenBy: (
            chatId,
            messageId,
            userId
        ) =>
            set(state => {
                const current =
                    state.messages[chatId] ?? [];

                return {
                    messages: {
                        ...state.messages,
                        [chatId]: current.map(message =>
                            message.id === messageId
                                ? {
                                      ...message,
                                      seenBy: (
                                          message.seenBy ?? []
                                      ).includes(userId)
                                          ? message.seenBy
                                          : [
                                                ...(message.seenBy ?? []),
                                                userId,
                                            ],
                                  }
                                : message
                        ),
                    },
                };
            }),

        clearChat: chatId =>
            set(state => {
                const messages = {
                    ...state.messages,
                };
                const lastVisible = {
                    ...state.lastVisible,
                };
                const hasMore = {
                    ...state.hasMore,
                };

                delete messages[chatId];
                delete lastVisible[chatId];
                delete hasMore[chatId];

                return { messages, lastVisible, hasMore };
            }),

        clear: () =>
            set({
                messages: {},
                lastVisible: {},
                hasMore: {},
            }),
    }));