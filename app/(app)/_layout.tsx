import { useTheme } from "@/src/providers/ThemeProvider";
import { useAuthStore } from "@/src/store/auth";
import { useChatStore } from "@/src/store/chat";
import { useChatRequestStore } from "@/src/store/chatRequest";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { View } from "react-native";

export default function AppLayout() {
    const theme = useTheme();

    const authUser = useAuthStore(
        (state) => state.authUser
    );

    const requests = useChatRequestStore(
        (state) => state.requests
    );

    const chats = useChatStore(
        (state) => state.chats
    );

    // Pending requests received by the current user
    const receivedRequestsCount = requests.filter(
        (request) =>
            request.receiverId === authUser?.uid &&
            request.status === "pending"
    ).length;

    // Number of chats that have unread messages
    const unreadChatsCount = chats.filter(
        (chat) =>
            (chat.unreadCounts?.[authUser?.uid ?? ""] ?? 0) > 0
    ).length;

    const tabIcon = (
        icon: keyof typeof Ionicons.glyphMap,
        focusedIcon: keyof typeof Ionicons.glyphMap,
    ) => {
        return ({ focused }: { color: string; focused: boolean }) => (
            <View
                style={{
                    width: 48,
                    height: 42,
                    borderRadius: 15,
                    alignItems: "center",
                    justifyContent: "center",

                    backgroundColor: focused
                        ? "rgba(255, 92, 122, 0.14)"
                        : "transparent",
                }}
            >
                <Ionicons
                    name={focused ? focusedIcon : icon}
                    size={27}
                    color={
                        focused
                            ? "#FF5C7A"
                            : "#777783"
                    }
                />
            </View>
        );
    };

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: false,

                tabBarStyle: {
                    height: 70,

                    backgroundColor: "#111116",

                    borderTopWidth: 1,
                    borderTopColor: "#24242B",

                    paddingTop: 8,
                    paddingBottom: 0,

                    shadowColor: "#000",
                    shadowOffset: {
                        width: 0,
                        height: -4,
                    },
                    shadowOpacity: 0.3,
                    shadowRadius: 16,

                    elevation: 12,
                },

                tabBarItemStyle: {
                    flex: 1,
                    height: 52,
                    alignItems: "center",
                    justifyContent: "center",
                },

                tabBarIconStyle: {
                    width: 48,
                    height: 42,
                    alignSelf: "center",
                },

                tabBarActiveTintColor: "#FF5C7A",
                tabBarInactiveTintColor: "#777783",

                tabBarHideOnKeyboard: true,

                tabBarBadgeStyle: {
                    backgroundColor: "#FF3B6B",
                    color: "#FFFFFF",
                    fontSize: 10,
                    fontWeight: "700",
                    minWidth: 18,
                    height: 18,
                    lineHeight: 18,
                    borderRadius: 9,
                    paddingHorizontal: 4,
                    top: -2,
                    right: -2,
                },
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: "Discover",
                    tabBarIcon: tabIcon(
                        "map-outline",
                        "map",
                    ),
                }}
            />

            <Tabs.Screen
                name="requests"
                options={{
                    title: "Likes",
                    tabBarIcon: tabIcon(
                        "heart-outline",
                        "heart",
                    ),

                    tabBarBadge:
                        receivedRequestsCount > 0
                            ? receivedRequestsCount > 99
                                ? "99+"
                                : receivedRequestsCount
                            : undefined,
                }}
            />

            <Tabs.Screen
                name="chats"
                options={{
                    title: "Messages",
                    tabBarIcon: tabIcon(
                        "chatbubble-ellipses-outline",
                        "chatbubble-ellipses",
                    ),

                    tabBarBadge:
                        unreadChatsCount > 0
                            ? unreadChatsCount > 99
                                ? "99+"
                                : unreadChatsCount
                            : undefined,
                }}
            />

            <Tabs.Screen
                name="profile"
                options={{
                    title: "Profile",
                    tabBarIcon: tabIcon(
                        "person-outline",
                        "person",
                    ),
                }}
            />
        </Tabs>
    );
}