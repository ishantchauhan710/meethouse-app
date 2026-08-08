import { router } from "expo-router";
import { FlatList } from "react-native";

import ChatListItem from "../components/chat/ChatListItem";
import AppScreen from "../components/ui/AppScreenOld";
import EmptyState from "../components/ui/EmptyState";
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";

import { useAuthStore } from "../store/auth";
import { useChatStore } from "../store/chat";

export default function ChatScreen() {
    const authUser = useAuthStore(
        state => state.authUser
    );

    const chats = useChatStore(
        state => state.chats
    );

    return (
        <AppScreen
            searchable
            scrollable={false}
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
                                id={
                                    user.id
                                }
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