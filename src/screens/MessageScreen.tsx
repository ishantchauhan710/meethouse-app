import { useLocalSearchParams } from "expo-router";
import { Animated, FlatList } from "react-native";

import ChatHeader from "../components/chat/ChatHeader";
import MessageBubble from "../components/chat/MessageBubble";
import MessageInput from "../components/chat/MessageInput";
import AppScreen from "../components/ui/AppScreenOld";

import { useKeyboardOffset } from "@/src/hooks/useKeyboardOffset";
import { useChatStore } from "@/src/store/chat";
import { useAutoScroll } from "../hooks/useAutoScroll";
import { useChatMessages } from "../hooks/useChatMessages";

import { Message } from "@/src/types/db";

export default function MessageScreen() {
    const { chatId } = useLocalSearchParams<{
        chatId: string;
    }>();

    const keyboardOffset = useKeyboardOffset();

    const chats = useChatStore(state => state.chats);

    const chat =
        chats.find(c => c.id === chatId) ?? null;

    const {
        authUser,
        messages,
        send,
        setTyping,
        lastMyMessageId,
    } = useChatMessages(chatId);

    const {
        listRef,
        onScroll,
        onContentSizeChange,
    } = useAutoScroll<Message>();

    return (
        <AppScreen
            scrollable={false}
            noPadding
        >
            <ChatHeader
                chatId={chatId}
                user={chat?.otherUser}
                typing={
                    !!(
                        chat?.otherUser &&
                        chat.typing?.[
                        chat.otherUser.id
                        ]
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
                onScroll={onScroll}
                onContentSizeChange={
                    onContentSizeChange
                }
                scrollEventThrottle={16}
            />

            <Animated.View
                style={{
                    transform: [
                        {
                            translateY:
                                Animated.multiply(
                                    keyboardOffset,
                                    -1
                                ),
                        },
                    ],
                }}
            >
                <MessageInput
                    onSend={send}
                    onTypingChange={setTyping}
                />
            </Animated.View>
        </AppScreen>
    );
}