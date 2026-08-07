import {
    useLocalSearchParams,
    useNavigation,
} from "expo-router";
import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";
import {
    Animated,
    FlatList,
} from "react-native";

import ChatHeader from "../components/chat/ChatHeader";
import MessageBubble from "../components/chat/MessageBubble";
import MessageInput from "../components/chat/MessageInput";
import AppScreen from "../components/ui/AppScreen";

import { useKeyboardOffset } from "@/src/hooks/useKeyboardOffset";

import {
    chatRepository,
    messageRepository,
} from "@/src/repository";

import { useAuthStore } from "@/src/store/auth";
import { useChatStore } from "@/src/store/chat";
import { useMessageStore } from "@/src/store/message";

import { Message } from "@/src/types/db";
import { realtimeService } from "../services";

const EMPTY_MESSAGES: Message[] = [];

export default function MessageScreen() {
    const { chatId } =
        useLocalSearchParams<{
            chatId: string;
        }>();

    const navigation =
        useNavigation();

    const authUser =
        useAuthStore(
            state => state.authUser
        );

    const keyboardOffset =
        useKeyboardOffset();

    const [loading] =
        useState(false);

    const [sending, setSending] =
        useState(false);

    const chats = useChatStore(
        state => state.chats
    );

    const messages =
        useMessageStore(
            state =>
                state.messages[
                chatId
                ] ?? EMPTY_MESSAGES
        );

    const chat =
        chats.find(
            c => c.id === chatId
        ) ?? null;

    const listRef =
        useRef<FlatList<Message>>(
            null
        );

    useEffect(() => {
        realtimeService.listenMessages(chatId);

        return () => {
            realtimeService.stopListeningMessages(chatId);
        };
    }, [chatId]);

    const initialScrollDone = useRef(false);

    const send =
        useCallback(
            async (
                text: string
            ) => {
                if (
                    !text.trim() ||
                    sending
                ) {
                    return;
                }

                try {
                    setSending(true);

                    await messageRepository.createMessage(
                        chatId,
                        {
                            senderId:
                                authUser!.uid,
                            text: text.trim(),
                            seenBy: [
                                authUser!
                                    .uid,
                            ],
                        }
                    );
                } finally {
                    setSending(
                        false
                    );
                }
            },
            [
                authUser,
                chatId,
                sending,
            ]
        );

    useEffect(() => {
        if (!authUser || messages.length === 0) {
            return;
        }

        messageRepository
            .markAllMessagesSeen(chatId)
            .catch(console.error);
    }, [
        authUser,
        chatId,
        messages.length,
    ]);

    const didInitialScroll = useRef(false);
    const isNearBottom = useRef(true);

    const lastMyMessageId =
        [...messages]
            .reverse()
            .find(
                m =>
                    m.senderId ===
                    authUser?.uid
            )?.id;

    return (
        <AppScreen
            loading={loading}
            scrollable={false}
            noPadding
        >
            <ChatHeader
                user={
                    chat?.otherUser
                }
                typing={
                    !!(
                        chat?.otherUser &&
                        chat.typing?.[chat.otherUser.id]
                    )
                }
            />

            <FlatList
                ref={listRef}
                data={messages}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <MessageBubble
                        message={item}
                        mine={
                            item.senderId ===
                            authUser?.uid
                        }
                        showSeen={
                            item.id ===
                            lastMyMessageId
                        }
                        seen={
                            !!chat?.otherUser &&
                            item.seenBy.includes(
                                chat.otherUser.id
                            )
                        }
                    />
                )}
                contentContainerStyle={{
                    padding: 16,
                    gap: 10,
                    paddingBottom: 90,
                    flexGrow: 1,
                }}
                showsVerticalScrollIndicator={false}
                onScroll={({ nativeEvent }) => {
                    const {
                        contentOffset,
                        contentSize,
                        layoutMeasurement,
                    } = nativeEvent;

                    const distanceFromBottom =
                        contentSize.height -
                        layoutMeasurement.height -
                        contentOffset.y;

                    isNearBottom.current =
                        distanceFromBottom < 100;
                }}
                scrollEventThrottle={16}
                onContentSizeChange={() => {
                    if (
                        !didInitialScroll.current ||
                        isNearBottom.current
                    ) {
                        requestAnimationFrame(() => {
                            listRef.current?.scrollToEnd({
                                animated: didInitialScroll.current,
                            });

                            didInitialScroll.current = true;
                        });
                    }
                }}
            />

            <Animated.View
                style={{
                    transform: [
                        {
                            translateY:
                                Animated.multiply(
                                    keyboardOffset,
                                    -0.75
                                ),
                        },
                    ],
                }}
            >
                <MessageInput
                    onSend={send}
                    onTypingChange={(typing) => {
                        console.log("typing", typing)
                        chatRepository.setTyping(chatId, typing)
                    }}
                />
            </Animated.View>
        </AppScreen>
    );
}