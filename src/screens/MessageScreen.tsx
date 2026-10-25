import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Animated, FlatList, View } from "react-native";

import ChatHeader from "../components/chat/ChatHeader";
import MessageBubble from "../components/chat/MessageBubble";
import MessageInput from "../components/chat/MessageInput";
import AppScreen from "../components/ui/AppScreen";

import { useKeyboardOffset } from "@/src/hooks/useKeyboardOffset";
import { useChatStore } from "@/src/store/chat";
import { useAutoScroll } from "../hooks/useAutoScroll";
import { useChatMessages } from "../hooks/useChatMessages";

import { Message } from "@/src/types/db";
import { AppBottomSheetRef } from "../components/ui/AppBottomSheet";
import ConfirmationDialog, { ConfirmationDialogRef } from "../components/ui/ConfirmationDialog";
import MenuBottomSheet, { MenuAction } from "../components/ui/MenuBottomSheet";
import Pressable from "../components/ui/Pressable";
import Text from "../components/ui/Text";
import { userRepository } from "../repository";
import { useUserStore } from "../store/user";
import { formatDateSeparator, getMessageDate, isSameDay } from "../util/date";
import { showSuccess } from "../util/toast";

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
        hasMore,
        loadingMore,
        loadMore,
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

    /**
     * Handle scroll to trigger pagination when reaching the top
     */
    const handleScroll = (event: any) => {
        onScroll(event); // Keep auto-scroll tracking functional

        const offsetY = event.nativeEvent.contentOffset.y;
        // Trigger loadMore when scrolled within 50px of the top
        if (offsetY < 50 && hasMore && !loadingMore) {
            loadMore();
        }
    };

    /**
     * Scroll to bottom after layout/keyboard changes.
     */
    const scrollToBottom = () => {
        requestAnimationFrame(() => {
            listRef.current?.scrollToEnd({
                animated: false,
            });

            setTimeout(() => {
                listRef.current?.scrollToEnd({
                    animated: false,
                });
            }, 100);
        });
    };

    /**
     * New message sent.
     */
    useEffect(() => {
        if (!lastMyMessageId) return;

        scrollToBottom();
    }, [lastMyMessageId]);

    /**
     * Keyboard opened.
     */
    useEffect(() => {
        if (keyboardOffset <= 0) return;

        const timer = setTimeout(() => {
            scrollToBottom();
        }, 100);

        return () => clearTimeout(timer);
    }, [keyboardOffset]);

    const [activeTab, setActiveTab] = useState<"chat" | "profile">("chat");

    const menuRef = useRef<AppBottomSheetRef>(null);

    const isArchived =
        !!chatId &&
        user?.archivedChatIds?.includes(chatId);

    const actions: MenuAction[] = [
        {
            label: "View Profile",
            onClick: () =>
                router.push(`/profile/${user?.id}`),
        },
        {
            label: "Block",
            variant: "danger",
            onClick: () => {
                confirmationRef.current?.present();
            },
        },
        {
            label: isArchived
                ? "Unarchive"
                : "Archive",
            onClick: async () => {
                if (!chatId) return;

                if (isArchived) {
                    await userRepository.unarchiveChat(
                        chatId
                    );

                    showSuccess("Chat unarchived");
                    router.back();
                } else {
                    await userRepository.archiveChat(
                        chatId
                    );

                    showSuccess("Chat archived");
                    router.back();
                }
            },
        },
    ];

    const confirmationRef =
        useRef<ConfirmationDialogRef>(null);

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
                onMoreClick={() => menuRef.current?.present()}
            />
            <View className="flex-row border-b border-border">
                <Pressable
                    onPress={() => setActiveTab("chat")}
                    className="flex-1 items-center pb-3"
                >
                    <Text
                        className={`text-[15px] font-semibold ${activeTab === "chat"
                            ? "text-foreground"
                            : "text-foreground"
                            }`}
                    >
                        Chat
                    </Text>

                    {activeTab === "chat" && (
                        <View className="absolute bottom-[-1px] h-[2px] w-12 rounded-full bg-foreground" />
                    )}
                </Pressable>

                <Pressable
                    onPress={() => {
                        router.push(`/profile/${chat?.otherUser?.id}`);
                    }}
                    className="flex-1 items-center pb-3"
                >
                    <Text
                        className={`text-[15px] font-semibold ${activeTab === "profile"
                            ? "text-primary"
                            : "text-muted-foreground"
                            }`}
                    >
                        Profile
                    </Text>

                    {activeTab === "profile" && (
                        <View className="absolute bottom-[-1px] h-[2px] w-12 rounded-full bg-foreground" />
                    )}
                </Pressable>
            </View>

            {activeTab === "chat" && (
                <>
                    {/* Chat area */}
                    <Animated.View
                        style={{
                            flex: 1,
                            marginBottom: keyboardOffset,
                        }}
                    >
                        <FlatList
                            ref={listRef}
                            data={messages}
                            keyExtractor={item => item.id}
                            ListHeaderComponent={
                                loadingMore ? (
                                    <View className="py-4 items-center justify-center">
                                        <ActivityIndicator size="small" />
                                    </View>
                                ) : null
                            }
                            renderItem={({ item, index }) => {
                                const mine =
                                    item.senderId === authUser?.uid;

                                const previousMessage =
                                    messages[index - 1];

                                const nextMessage =
                                    messages[index + 1];

                                const isFirstInGroup =
                                    !previousMessage ||
                                    previousMessage.senderId !== item.senderId;

                                const isLastInGroup =
                                    !nextMessage ||
                                    nextMessage.senderId !== item.senderId;

                                const currentDate = getMessageDate(item);
                                const previousDate = previousMessage
                                    ? getMessageDate(previousMessage)
                                    : null;

                                const showDateSeparator =
                                    !!currentDate &&
                                    (!previousDate ||
                                        !isSameDay(currentDate, previousDate));

                                return (
                                    <View>
                                        {/* Date separator */}
                                        {showDateSeparator && currentDate && (
                                            <View className="items-center py-3">
                                                <View className="rounded-full px-3 py-1">
                                                    <Text className="text-[10px] font-medium text-neutral-500">
                                                        {formatDateSeparator(currentDate)}
                                                    </Text>
                                                </View>
                                            </View>
                                        )}

                                        {/* Message */}
                                        <View
                                            style={{
                                                marginTop: isFirstInGroup ? 10 : 0,
                                                marginBottom: isLastInGroup ? 10 : 4,
                                            }}
                                        >
                                            <MessageBubble
                                                message={item}
                                                mine={mine}
                                                chatId={chatId}
                                                user={
                                                    mine
                                                        ? user
                                                        : chat?.otherUser
                                                }
                                                showSeen={mine}
                                                seen={
                                                    !!chat?.otherUser &&
                                                    item.seenBy.includes(
                                                        chat.otherUser.id
                                                    )
                                                }
                                                showAvatar={false}
                                            />
                                        </View>
                                    </View>
                                );
                            }}
                            contentContainerStyle={{
                                paddingHorizontal: 6,
                                paddingTop: 8,
                                paddingBottom: 16,
                                flexGrow: 1,
                            }}
                            showsVerticalScrollIndicator={false}
                            onScroll={handleScroll}
                            onContentSizeChange={onContentSizeChange}
                            scrollEventThrottle={16}
                            keyboardShouldPersistTaps="handled"
                            keyboardDismissMode="none"
                        />
                    </Animated.View>

                    {/* Input */}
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
                </>
            )}

            <MenuBottomSheet
                ref={menuRef}
                title="Options"
                actions={actions}
            />

            <ConfirmationDialog
                ref={confirmationRef}
                title={`Block ${chat?.otherUser?.displayName}?`}
                description="They won't be able to send you messages or interact with you."
                actionText="Block"
                cancelText="Cancel"
                actionVariant="danger"
                onAction={async () => {
                    if (!chat?.otherUser) return;

                    await userRepository.blockUser(chat?.otherUser?.id);
                    useChatStore.getState().removeChat(chat.id);
                    router.back();
                    showSuccess("User blocked");
                }}
            />

        </AppScreen>
    );
}