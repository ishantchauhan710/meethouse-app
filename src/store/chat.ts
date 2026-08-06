import { create } from "zustand";

import { Chat } from "../types/db";

type ChatStore = {
    chats: Chat[];

    setChats: (chats: Chat[]) => void;

    clear: () => void;
};

export const useChatStore =
    create<ChatStore>(set => ({
        chats: [],

        setChats: chats =>
            set({ chats }),

        clear: () =>
            set({ chats: [] }),
    }));