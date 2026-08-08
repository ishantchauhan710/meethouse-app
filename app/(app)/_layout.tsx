import { useTheme } from "@/src/providers/ThemeProvider";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { View } from "react-native";

export default function AppLayout() {
    const theme = useTheme();

    const tabIcon = (
        icon: keyof typeof Ionicons.glyphMap,
        focusedIcon: keyof typeof Ionicons.glyphMap,
    ) => {
        return ({ focused }: { color: string; focused: boolean }) => (
            <View
                style={{
                    width: 44,
                    height: 44,
                    borderRadius: 16,

                    alignItems: "center",
                    justifyContent: "center",

                    backgroundColor: focused
                        ? "rgba(255, 59, 127, 0.10)"
                        : "transparent",
                }}
            >
                <Ionicons
                    name={focused ? focusedIcon : icon}
                    size={24}
                    color={focused ? theme.primary : "#A1A1AA"}
                />
            </View>
        );
    };

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: false,

                tabBarActiveTintColor: theme.primary,
                tabBarInactiveTintColor: "#A1A1AA",

                tabBarStyle: {
                    height: 64,
                    backgroundColor: "#FFFFFF",

                    borderTopWidth: 1,
                    borderTopColor: "#F0F0F4",

                    paddingTop: 0,
                    paddingBottom: 0,

                    shadowColor: "#000",
                    shadowOffset: {
                        width: 0,
                        height: -2,
                    },
                    shadowOpacity: 0.06,
                    shadowRadius: 12,

                    elevation: 8,
                },

                tabBarItemStyle: {
                    flex: 1,
                    height: 64,

                    alignItems: "center",
                    justifyContent: "center",

                    paddingTop: 0,
                    paddingBottom: 0,
                    marginTop: 0,
                    marginBottom: 0,
                },

                tabBarIconStyle: {
                    width: 44,
                    height: 44,

                    margin: 0,
                    padding: 0,

                    alignSelf: "center",
                },

                tabBarHideOnKeyboard: true,
            }}
        >
            {/* Discover */}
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

            {/* Likes */}
            <Tabs.Screen
                name="requests"
                options={{
                    title: "Likes",
                    tabBarIcon: tabIcon(
                        "heart-outline",
                        "heart",
                    ),
                }}
            />

            {/* Messages */}
            <Tabs.Screen
                name="chats"
                options={{
                    title: "Messages",
                    tabBarIcon: tabIcon(
                        "chatbubble-ellipses-outline",
                        "chatbubble-ellipses",
                    ),
                }}
            />

            {/* Profile */}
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