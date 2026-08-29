import { router } from "expo-router";
import { FlatList, View } from "react-native";

import ChatListItem from "../components/chat/ChatListItem";
import AppScreen from "../components/ui/AppScreen";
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
            scrollable={false}
        >
            <VStack className="flex-1">
                {/* Header */}
                <View>
                    <Text className="text-2xl font-bold text-foreground">
                        Messages
                    </Text>

                    {chats.length > 0 && (
                        <Text className="mt-1 text-base text-muted-foreground">
                            Your conversations
                        </Text>
                    )}
                </View>

                {/* Conversations */}
                <FlatList
                    data={chats}
                    keyExtractor={item => item.id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{
                        flexGrow: 1,
                        paddingBottom: 24,
                    }}
                    renderItem={({ item, index }) => {
                        const user = item.otherUser;

                        if (!user) return null;

                        const unread =
                            authUser
                                ? item.unreadCounts?.[
                                authUser.uid
                                ] ?? 0
                                : 0;

                        return (
                            <ChatListItem
                                id={user.id}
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
                                unread={unread}
                                online={user.online}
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
                        <VStack
                            align="center"
                            justify="center"
                            className="flex-1 px-10 pb-20"
                        >
                            <Text className="text-center text-[16px] font-medium text-foreground">
                                No conversations yet
                            </Text>

                            <Text className="mt-2 max-w-[260px] text-center text-[13px] leading-[19px] text-muted-foreground">
                                Start a conversation with
                                someone nearby and your
                                messages will appear here.
                            </Text>
                        </VStack>
                    }
                />
            </VStack>
        </AppScreen>
    );
}