import { useAuthStore } from "@/src/store/auth";
import { useChatStore } from "@/src/store/chat";
import { useChatRequestStore } from "@/src/store/chatRequest";
import { useProfileVisitStore } from "@/src/store/profileVisit";
import { useUserStore } from "@/src/store/user";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Image, View } from "react-native";

const COLORS = {
    // AMOLED
    tabBackground: "#111111",

    // Premium dating-app red
    active: "#FF3B7F",
    activeBorder: "#FF3B7F",

    // Soft inactive gray
    inactive: "#FFFFFF",

    // Profile placeholder
    placeholder: "#141416",

    // Notifications
    badge: "#FF4458",
};

export default function AppLayout() {
    const authUser = useAuthStore(
        state => state.authUser
    );

    const user = useUserStore(
        state => state.user
    );

    const requests = useChatRequestStore(
        state => state.requests
    );

    const chats = useChatStore(
        state => state.chats
    );

    const profileViews = useProfileVisitStore(
        state => state.profileVisits
    );

    const receivedRequestsCount =
        requests.filter(
            request =>
                request.receiverId ===
                authUser?.uid &&
                request.status === "pending"
        ).length;

    const unreadChatsCount =
        chats.filter(
            chat =>
                (chat.unreadCounts?.[
                    authUser?.uid ?? ""
                ] ?? 0) > 0
        ).length;

    const profileViewsCount =
        profileViews.length;

    const tabIcon = (
        icon: keyof typeof MaterialCommunityIcons.glyphMap,
        focusedIcon: keyof typeof MaterialCommunityIcons.glyphMap,
    ) => {
        return ({
            focused,
        }: {
            color: string;
            focused: boolean;
        }) => (
            <View
                style={{
                    width: 48,
                    height: 42,
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                <MaterialCommunityIcons
                    name={
                        focused
                            ? focusedIcon
                            : icon
                    }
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
        const photoURL =
            user?.profilePictureUrl;

        return (
            <View
                style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    alignItems: "center",
                    justifyContent: "center",

                    borderWidth: focused
                        ? 2
                        : 0,

                    borderColor:
                        COLORS.activeBorder,
                }}
            >
                {photoURL ? (
                    <Image
                        source={{
                            uri: photoURL,
                        }}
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
                            backgroundColor:
                                COLORS.placeholder,

                            alignItems:
                                "center",
                            justifyContent:
                                "center",
                        }}
                    >
                        <MaterialCommunityIcons
                            name="account"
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

    const isEligibleToClaimReward =
        user?.lastRewardClaimedOn
            ? new Date(
                user.lastRewardClaimedOn.toDate()
            ).toDateString() !==
            new Date().toDateString()
            : true;

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: false,

                tabBarStyle: {
                    height: 60,

                    // Pure AMOLED black
                    backgroundColor:
                        COLORS.tabBackground,

                    borderTopWidth: 0,

                    paddingTop: 4,

                    elevation: 0,

                    shadowOpacity: 0,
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

                tabBarActiveTintColor:
                    COLORS.active,

                tabBarInactiveTintColor:
                    COLORS.inactive,

                tabBarHideOnKeyboard: true,

                tabBarBadgeStyle: {
                    backgroundColor:
                        COLORS.badge,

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
            {/* Discover */}
            <Tabs.Screen
                name="home"
                options={{
                    title: "Discover",

                    tabBarIcon: tabIcon(
                        "map-marker",
                        "map-marker",
                    ),
                }}
            />

            {/* Likes */}
            <Tabs.Screen
                name="requests"
                options={{
                    title: "Likes",

                    tabBarIcon: tabIcon(
                        "heart",
                        "heart",
                    ),

                    tabBarBadge:
                        receivedRequestsCount >
                            0
                            ? receivedRequestsCount >
                                99
                                ? "99+"
                                : receivedRequestsCount
                            : undefined,
                }}
            />

            {/* Messages */}
            <Tabs.Screen
                name="chats"
                options={{
                    title: "Messages",

                    tabBarIcon: tabIcon(
                        "chat",
                        "chat",
                    ),

                    tabBarBadge:
                        unreadChatsCount >
                            0
                            ? unreadChatsCount >
                                99
                                ? "99+"
                                : unreadChatsCount
                            : undefined,
                }}
            />

            {/* Rewards */}
            <Tabs.Screen
                name="rewards"
                options={{
                    title: "Rewards",

                    tabBarIcon: tabIcon(
                        "star",
                        "star",
                    ),

                    tabBarBadge:
                        isEligibleToClaimReward
                            ? "1"
                            : undefined,
                }}
            />

            {/* Profile */}
            <Tabs.Screen
                name="profile"
                options={{
                    title: "Profile",

                    tabBarIcon:
                        profileTabIcon,

                }}
            />
        </Tabs>
    );
}