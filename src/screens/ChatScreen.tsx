import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList } from "react-native";

import ChatListItem from "../components/chat/ChatListItem";
import AppScreen from "../components/ui/AppScreen";
import EmptyState from "../components/ui/EmptyState";
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";

import { chatRepository } from "../repository";
import { useAuthStore } from "../store/auth";
import { Chat } from "../types/db";

export default function ChatScreen() {
    const authUser = useAuthStore(
        state => state.authUser
    );

    const [loading, setLoading] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [chats, setChats] =
        useState<Chat[]>([]);

    const loadChats = useCallback(
        async (
            showLoader = true
        ) => {
            try {
                if (showLoader) {
                    setLoading(true);
                } else {
                    setRefreshing(true);
                }

                const data =
                    await chatRepository.getChats();

                setChats(data);
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        []
    );

    useFocusEffect(
        useCallback(() => {
            loadChats();

            return () => {};
        }, [loadChats])
    );

    return (
        <AppScreen
            searchable
            scrollable={false}
            loading={loading}
        >
            <VStack className="flex-1">
                <Text className="mb-4 text-4xl font-bold">
                    Messages
                </Text>

                <FlatList
                    data={chats}
                    keyExtractor={item => item.id}
                    showsVerticalScrollIndicator={
                        false
                    }
                    refreshing={refreshing}
                    onRefresh={() =>
                        loadChats(false)
                    }
                    contentContainerStyle={{
                        flexGrow: 1,
                        paddingBottom: 24,
                    }}
                    renderItem={({ item }) => {
                        const user =
                            item.otherUser;

                        if (!user) return null;

                        return (
                            <ChatListItem
                                image={
                                    user.profilePictureUrl
                                }
                                name={
                                    user.displayName
                                }
                                subtitle={
                                    item.lastMessage ||
                                    "Say hi 👋"
                                }
                                time={
                                    item.lastMessageAt
                                }
                                unread={
                                    authUser
                                        ? item
                                              .unreadCounts?.[
                                              authUser
                                                  .uid
                                          ] ?? 0
                                        : 0
                                }
                                online={
                                    user.online
                                }
                                onPress={() =>
                                    router.push({
                                        pathname:
                                            "/messages/[chatId]",
                                        params: {
                                            chatId:
                                                item.id,
                                        },
                                    })
                                }
                            />
                        );
                    }}
                    ListEmptyComponent={
                        <EmptyState
                            icon="chatbubble-ellipses-outline"
                            title="No conversations yet"
                            description="Start a conversation by sending a message to someone nearby."
                        />
                    }
                />
            </VStack>
        </AppScreen>
    );
}