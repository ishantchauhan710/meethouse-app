import { useLocalSearchParams } from "expo-router";
import { Animated, FlatList, View } from "react-native";

import ChatHeader from "../components/chat/ChatHeader";
import MessageBubble from "../components/chat/MessageBubble";
import MessageInput from "../components/chat/MessageInput";
import AppScreen from "../components/ui/AppScreen";

import { useKeyboardOffset } from "@/src/hooks/useKeyboardOffset";
import { useChatStore } from "@/src/store/chat";
import { useAutoScroll } from "../hooks/useAutoScroll";
import { useChatMessages } from "../hooks/useChatMessages";

import { Message } from "@/src/types/db";
import { useUserStore } from "../store/user";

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

    const user = useUserStore(state => state.user);

    const {
        listRef,
        onScroll,
        onContentSizeChange,
    } = useAutoScroll<Message>();

    return (
        <AppScreen showHeader={false} padding={false}>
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
                keyExtractor={(item) => item.id}
                renderItem={({ item, index }) => {
                    const mine = item.senderId === authUser?.uid;

                    const previousMessage = messages[index - 1];
                    const nextMessage = messages[index + 1];

                    const isFirstInGroup =
                        !previousMessage ||
                        previousMessage.senderId !== item.senderId;

                    const isLastInGroup =
                        !nextMessage ||
                        nextMessage.senderId !== item.senderId;

                    return (
                        <View
                            style={{
                                marginTop: isFirstInGroup ? 10 : 0,
                                marginBottom: isLastInGroup ? 10 : 4,
                            }}
                        >
                            <MessageBubble
                                message={item}
                                mine={mine}
                                user={
                                    mine
                                        ? user
                                        : chat?.otherUser
                                }
                                showSeen={
                                    mine &&
                                    item.id === lastMyMessageId
                                }
                                seen={
                                    !!chat?.otherUser &&
                                    item.seenBy.includes(
                                        chat.otherUser.id
                                    )
                                }
                                showAvatar={
                                    !mine && isLastInGroup
                                }
                            />
                        </View>
                    );
                }}
                contentContainerStyle={{
                    paddingHorizontal: 6,
                    paddingTop: 8,
                    paddingBottom: 250,
                    flexGrow: 1,
                }}
                showsVerticalScrollIndicator={false}
                onScroll={onScroll}
                onContentSizeChange={onContentSizeChange}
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