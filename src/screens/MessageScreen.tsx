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
import { Chat, Message } from "@/src/types/db";
import { Timestamp } from "@react-native-firebase/firestore";

export default function MessageScreen() {
    const { chatId } = useLocalSearchParams<{
        chatId: string;
    }>();

    const navigation = useNavigation();

    const authUser = useAuthStore(
        state => state.authUser
    );

    const keyboardOffset =
        useKeyboardOffset();

    const [loading, setLoading] =
        useState(true);

    const [sending, setSending] =
        useState(false);

    const [chat, setChat] =
        useState<Chat | null>(null);

    const [messages, setMessages] =
        useState<Message[]>([]);

    const listRef =
        useRef<FlatList<Message>>(null);

    useEffect(() => {
        load();
    }, []);

    async function load() {
        try {
            setLoading(true);

            const chats =
                await chatRepository.getChats();

            const current = chats.find(
                c => c.id === chatId
            );

            if (current) {
                setChat(current);

                navigation.setOptions({
                    headerShown: false,
                });
            }

            const msgs =
                await messageRepository.getMessages(
                    chatId
                );

            setMessages(msgs);

            await messageRepository.markAllMessagesSeen(
                chatId
            );

            requestAnimationFrame(() => {
                listRef.current?.scrollToEnd({
                    animated: false,
                });
            });
        } finally {
            setLoading(false);
        }
    }

    const send = useCallback(
        async (text: string) => {
            if (!text.trim() || sending) {
                return;
            }

            try {
                setSending(true);

                const message =
                    await messageRepository.createMessage(
                        chatId,
                        {
                            senderId: authUser!.uid,
                            text: text.trim(),
                            seenBy: [authUser!.uid],
                        }
                    );

                setMessages(prev => [
                    ...prev,
                    {
                        ...message,
                        seenBy: [authUser!.uid],
                        createdAt:
                            Timestamp.now(),
                    },
                ]);

                requestAnimationFrame(() => {
                    listRef.current?.scrollToEnd({
                        animated: true,
                    });
                });
            } finally {
                setSending(false);
            }
        },
        [authUser, chatId, sending]
    );
    return (
        <AppScreen
            loading={loading}
            scrollable={false}
            noPadding
        >
            <ChatHeader
                user={chat?.otherUser}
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
                    />
                )}
                contentContainerStyle={{
                    padding: 16,
                    gap: 10,
                    paddingBottom: 90,
                    flexGrow: 1,
                }}
                showsVerticalScrollIndicator={
                    false
                }
                onContentSizeChange={() =>
                    listRef.current?.scrollToEnd(
                        {
                            animated: true,
                        }
                    )
                }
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
                />
            </Animated.View>
        </AppScreen>
    );
}