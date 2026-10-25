import { useCallback, useEffect, useState } from "react";

import { chatRepository, messageRepository } from "@/src/repository";
import { useAuthStore } from "@/src/store/auth";
import { useMessageStore } from "@/src/store/message";
import { realtimeService } from "../services";
import { Message } from "../types/db";

export function useChatMessages(chatId: string) {
    const EMPTY_MESSAGES: Message[] = [];
    const authUser = useAuthStore(state => state.authUser);

    const messages = useMessageStore(
        state => state.messages[chatId] ?? EMPTY_MESSAGES
    );

    const hasMore = useMessageStore(
        state => state.hasMore[chatId] ?? false
    );

    const [sending, setSending] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);

    useEffect(() => {
        realtimeService.listenMessages(chatId);

        return () => {
            realtimeService.stopListeningMessages(chatId);
        };
    }, [chatId]);

    useEffect(() => {
        if (!authUser || messages.length === 0) return;

        messageRepository
            .markAllMessagesSeen(chatId)
            .catch(console.error);
    }, [authUser, chatId, messages.length]);

    /**
     * Load older messages when scrolling to the top
     */
    const loadMore = useCallback(async () => {
        if (loadingMore || !hasMore) return;

        try {
            setLoadingMore(true);
            await realtimeService.loadMoreMessages(chatId);
        } catch (error) {
            console.error("Failed to load more messages:", error);
        } finally {
            setLoadingMore(false);
        }
    }, [chatId, loadingMore, hasMore]);

    const send = useCallback(
        async (text: string) => {
            if (!text.trim() || sending) return;

            try {
                setSending(true);

                await messageRepository.createMessage(chatId, {
                    senderId: authUser!.uid,
                    text: text.trim(),
                    seenBy: [authUser!.uid],
                    type: "message",
                });
            } finally {
                setSending(false);
            }
        },
        [authUser, chatId, sending]
    );

    const sendCall = useCallback(
        async () => {
            if (!authUser) return;
            await messageRepository.createMessage(chatId, {
                senderId: authUser.uid,
                text: "📞 Voice call",
                type: "call",
                seenBy: [authUser.uid],
            });
        },
        [authUser, chatId]
    );

    const setTyping = useCallback(
        (typing: boolean) => {
            chatRepository.setTyping(chatId, typing);
        },
        [chatId]
    );

    const lastMyMessageId =
        [...messages]
            .reverse()
            .find(m => m.senderId === authUser?.uid)?.id;

    return {
        authUser,
        messages,
        hasMore,
        loadingMore,
        loadMore,
        send,
        sendCall,
        setTyping,
        lastMyMessageId,
    };
}