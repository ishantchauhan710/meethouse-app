import { create } from "zustand";

import { Message } from "../types/db";

type MessageStore = {
    messages: Record<string, Message[]>;

    setMessages: (
        chatId: string,
        messages: Message[]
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
                    current.length ===
                    messages.length &&
                    current.every(
                        (
                            message,
                            index
                        ) => {
                            const next =
                                messages[
                                index
                                ];

                            return (
                                message.id ===
                                next?.id &&
                                message.updatedAt
                                    ?.seconds ===
                                next
                                    ?.updatedAt
                                    ?.seconds &&
                                message.updatedAt
                                    ?.nanoseconds ===
                                next
                                    ?.updatedAt
                                    ?.nanoseconds
                            );
                        }
                    );

                if (same) {
                    return state;
                }

                return {
                    messages: {
                        ...state.messages,
                        [chatId]:
                            messages,
                    },
                };
            }),

        clearChat: chatId =>
            set(state => {
                const messages = {
                    ...state.messages,
                };

                delete messages[
                    chatId
                ];

                return {
                    messages,
                };
            }),

        clear: () =>
            set({
                messages: {},
            }),
    }));