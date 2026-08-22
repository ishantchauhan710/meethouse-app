import { useTheme } from "@/src/providers/ThemeProvider";
import { useAuthStore } from "@/src/store/auth";
import { useChatStore } from "@/src/store/chat";
import { useChatRequestStore } from "@/src/store/chatRequest";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Image, View } from "react-native";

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
                    size={32}
                    color={focused ? "#FFFFFF" : "#777783"}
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
                    borderWidth: focused ? 1 : 0,
                    borderColor: "#FFFFFF",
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
                            backgroundColor: "#24242B",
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
                            size={22}
                            color={
                                focused
                                    ? "#FF5C7A"
                                    : "#777783"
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
                    backgroundColor: "#0A0A0D",
                    borderTopWidth: 0,
                    // borderTopColor: "#24242B",
                    paddingTop: 4,
                    // paddingBottom: 0,
                    // shadowColor: "#000",
                    // shadowOffset: {
                    //     width: 0,
                    //     height: -4,
                    // },
                    // shadowOpacity: 0.3,
                    // shadowRadius: 16,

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
                    tabBarIcon:
                        tabIcon("star-circle-outline", "star-circle")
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