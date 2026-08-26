import { useAuthStore } from "@/src/store/auth";
import { useChatStore } from "@/src/store/chat";
import { useChatRequestStore } from "@/src/store/chatRequest";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Image, View } from "react-native";

const COLORS = {
    tabBackground: "#21152F",
    active: "#FFFFFF",
    inactive: "#A99BB8",
    activeBorder: "#C084FC",
    placeholder: "#342443",
    badge: "#A855F7",
};

export default function AppLayout() {
    const authUser = useAuthStore(
        (state) => state.authUser
    );

    const requests = useChatRequestStore(
        (state) => state.requests
    );

    const chats = useChatStore(
        (state) => state.chats
    );

    const receivedRequestsCount = requests.filter(
        (request) =>
            request.receiverId === authUser?.uid &&
            request.status === "pending"
    ).length;

    const unreadChatsCount = chats.filter(
        (chat) =>
            (chat.unreadCounts?.[authUser?.uid ?? ""] ?? 0) > 0
    ).length;

    const tabIcon = (
        icon: keyof typeof MaterialCommunityIcons.glyphMap,
        focusedIcon: keyof typeof MaterialCommunityIcons.glyphMap,
    ) => {
        return ({ focused }: { color: string; focused: boolean }) => (
            <View
                style={{
                    width: 48,
                    height: 42,
                    borderRadius: 15,
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                <MaterialCommunityIcons
                    name={focused ? focusedIcon : icon}
                    size={30}
                    color={
                        focused
                            ? COLORS.active
                            : COLORS.inactive
                    }
                />
            </View>
        );
    };

    const profileTabIcon = ({
        focused,
    }: {
        focused: boolean;
    }) => {
        const photoURL = authUser?.photoURL;

        return (
            <View
                style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: focused ? 2 : 0,
                    borderColor: COLORS.activeBorder,
                }}
            >
                {photoURL ? (
                    <Image
                        source={{ uri: photoURL }}
                        style={{
                            width: 36,
                            height: 36,
                            borderRadius: 18,
                        }}
                    />
                ) : (
                    <View
                        style={{
                            width: 36,
                            height: 36,
                            borderRadius: 18,
                            backgroundColor: COLORS.placeholder,
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <MaterialCommunityIcons
                            name={
                                focused
                                    ? "account"
                                    : "account-outline"
                            }
                            size={23}
                            color={
                                focused
                                    ? COLORS.active
                                    : COLORS.inactive
                            }
                        />
                    </View>
                )}
            </View>
        );
    };

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: false,

                tabBarStyle: {
                    height: 60,
                    backgroundColor: COLORS.tabBackground,
                    borderTopWidth: 0,

                    paddingTop: 4,

                    elevation: 12,

                    shadowColor: "#000",
                    shadowOffset: {
                        width: 0,
                        height: -4,
                    },
                    shadowOpacity: 0.25,
                    shadowRadius: 12,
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

                tabBarActiveTintColor: COLORS.active,
                tabBarInactiveTintColor: COLORS.inactive,

                tabBarHideOnKeyboard: true,

                tabBarBadgeStyle: {
                    backgroundColor: COLORS.badge,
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
                        "map-marker-outline",
                        "map-marker",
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
                        "chat-outline",
                        "chat",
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
                name="rewards"
                options={{
                    title: "Rewards",
                    tabBarIcon: tabIcon(
                        "star-outline",
                        "star"
                    ),
                }}
            />

            <Tabs.Screen
                name="profile"
                options={{
                    title: "Profile",
                    tabBarIcon: profileTabIcon,
                }}
            />
        </Tabs>
    );
}