import { FlatList } from "react-native";

import { useState } from "react";
import ChatListItem from "../components/chat/ChatListItem";
import AppScreen from "../components/ui/AppScreen";
import EmptyState from "../components/ui/EmptyState";
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { useAuthStore } from "../store/auth";
import { Chat } from "../types/db";


export default function ChatScreen() {
    const authUser = useAuthStore((state) => state.authUser)
    const [chats, setChats] = useState<Chat[]>([]);

    return (
        <AppScreen
            searchable
            scrollable={false}
        >
            <VStack>
                <Text className="text-4xl font-bold">
                    Messages
                </Text>

                <FlatList
                    data={chats}
                    renderItem={({ item }) => {
                        const user = item?.membersData?.filter((u) => u.id !== authUser?.uid)[0];
                        if(!user) return null
                        return (
                            <ChatListItem
                                image={user.profilePictureUrl}
                                name={user.displayName}
                                subtitle={item.lastMessage}
                                time={item.lastMessageAt?.toString() || ""}
                                unread={4}
                                online={user.online}
                            />
                        )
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