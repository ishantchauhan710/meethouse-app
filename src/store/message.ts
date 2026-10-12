
import { create } from "zustand";

import { Message } from "../types/db";

type MessageStore = {
    messages: Record<string, Message[]>;

    setMessages: (
        chatId: string,
        messages: Message[]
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

                delete messages[chatId];

                return { messages };
            }),

        clear: () =>
            set({
                messages: {},
            }),
    }));
