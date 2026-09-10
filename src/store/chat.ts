import { create } from "zustand";

import { Chat } from "../types/db";

type ChatStore = {
    chats: Chat[];

    setChats: (chats: Chat[]) => void;
    removeChat: (chatId: string) => void;

    clear: () => void;
};

export const useChatStore =
    create<ChatStore>(set => ({
        chats: [],

        setChats: chats =>
            set({ chats }),

        removeChat: chatId =>
            set(state => ({
                chats: state.chats.filter(
                    chat => chat.id !== chatId
                ),
            })),

        clear: () =>
            set({ chats: [] }),
    }));