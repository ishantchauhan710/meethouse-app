import { router } from "@/src/util/router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, View } from "react-native";

import ChatListItem from "../components/chat/ChatListItem";
import AppScreen from "../components/ui/AppScreen";
import { VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";

import { Image } from "expo-image";
import { useAuthStore } from "../store/auth";
import { useChatStore } from "../store/chat";
import { useUserStore } from "../store/user";

export default function ChatScreen() {
    const [showArchived, setShowArchived] =
        useState(false);

    const authUser = useAuthStore(
        state => state.authUser
    );

    const chats = useChatStore(
        state => state.chats
    );

    const EMPTY_ARRAY: string[] = [];

    const archivedChatIds = useUserStore(
        state => state.user?.archivedChatIds ?? EMPTY_ARRAY
    );

    console.log("ARCHIVED CHATS", archivedChatIds);

    // Split chats locally based on archivedChatIds
    const {
        activeChats,
        archivedChats,
    } = useMemo(() => {
        const archivedIds = new Set(
            archivedChatIds
        );

        return {
            activeChats: chats.filter(
                chat => !archivedIds.has(chat.id)
            ),

            archivedChats: chats.filter(
                chat => archivedIds.has(chat.id)
            ),
        };
    }, [chats, archivedChatIds]);

    console.log("ACTIVE CHATS", activeChats);
    console.log("ARCHIVED CHATS", archivedChats);

    const renderChat = ({
        item,
    }: {
        item: (typeof chats)[number];
    }) => {
        const user = item.otherUser;

        if (!user) return null;

        const unread = authUser
            ? item.unreadCounts?.[
            authUser.uid
            ] ?? 0
            : 0;

        return (
            <ChatListItem
                id={user.id}
                image={user.profilePictureUrl}
                name={user.displayName}
                subtitle={
                    item.lastMessage || "Say hi 👋"
                }
                time={item.lastMessageAt}
                unread={unread}
                // online={user.online}
                onPress={() =>
                    router.push({
                        pathname: "/messages/[chatId]",
                        params: {
                            chatId: item.id,
                        },
                    })
                }
                onBlock={() => {
                    // setSelectedChat(item);
                    // confirmationRef.current?.present();
                }}
            />
        );
    };

    return (
        <AppScreen scrollable={true} shouldSwipeRefresh onSwipeRefresh={() => {}}>
            <VStack className="flex-1">
                {/* Header */}
                <View>
                    <Text className="text-2xl font-bold text-foreground">
                        Messages
                    </Text>

                    {activeChats.length > 0 && (
                        <Text className="mt-1 text-base text-muted-foreground">
                            Your conversations
                        </Text>
                    )}
                </View>

                {/* Conversations */}
                <FlatList
                    data={activeChats}
                    keyExtractor={item => item.id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{
                        flexGrow: 1,
                        paddingBottom: 24,
                    }}
                    renderItem={renderChat}
                    ListEmptyComponent={
                        <VStack
                            align="center"
                            justify="center"
                            className="flex-1 px-10 pb-20"
                        >
                            <Image
                                source={require("@/assets/images/app/messages_blank.png")}
                                contentFit="contain"
                                style={{
                                    width: 160,
                                    height: 160,
                                    marginBottom: 20,
                                }}
                            />

                            <Text className="text-center text-[16px] font-medium text-foreground">
                                No conversations yet
                            </Text>

                            <Text className="mt-2 max-w-[260px] text-center text-[13px] leading-[19px] text-muted-foreground">
                                Start a conversation
                                with someone nearby
                                and your messages
                                will appear here.
                            </Text>
                        </VStack>
                    }
                    ListFooterComponent={
                        archivedChats.length > 0 ? (
                            <View>
                                {/* Archived toggle */}
                                <Pressable
                                    onPress={() =>
                                        setShowArchived(
                                            value =>
                                                !value
                                        )
                                    }
                                    className="mt-2 flex-row items-center justify-center py-4 active:opacity-60"
                                >
                                    <Text className="text-[15px] font-medium text-primary">
                                        {showArchived
                                            ? "Hide Archived"
                                            : `Archived (${archivedChats.length})`}
                                    </Text>

                                    {/* <Text className="ml-1 text-[18px] text-primary">
                                        {showArchived
                                            ? "⌃"
                                            : "⌄"}
                                    </Text> */}
                                </Pressable>

                                {/* Archived chats */}
                                {showArchived &&
                                    archivedChats.map(
                                        chat => (
                                            <View
                                                key={
                                                    chat.id
                                                }
                                            >
                                                {renderChat(
                                                    {
                                                        item: chat,
                                                    }
                                                )}
                                            </View>
                                        )
                                    )}
                            </View>
                        ) : null
                    }
                />
            </VStack>
        </AppScreen>
    );
}