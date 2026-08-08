import { useTheme } from "@/src/providers/ThemeProvider";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { View } from "react-native";

export default function AppLayout() {

    const theme = useTheme()

    const tabIcon = (
        icon: keyof typeof Ionicons.glyphMap,
        focusedIcon: keyof typeof Ionicons.glyphMap,
    ) => {
        return ({ focused }: { color: string; focused: boolean }) => (
            <View
                style={{
                    width: 46,
                    height: 42,
                    borderRadius: 15,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: focused
                        ? "rgba(255,255,255,0.10)"
                        : "transparent",
                }}
            >
                <Ionicons
                    name={focused ? focusedIcon : icon}
                    size={23}
                    color={focused ? theme.primary : "#737373"}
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
                    height: 68,

                    // Deep premium black
                    backgroundColor: "#0B0B0D",

                    // Very subtle separation
                    borderTopWidth: 1,
                    borderTopColor: "#1C1C20",

                    paddingTop: 8,
                    paddingBottom: 8,

                    // iOS
                    shadowColor: "#000",
                    shadowOffset: {
                        width: 0,
                        height: -4,
                    },
                    shadowOpacity: 0.35,
                    shadowRadius: 16,

                    // Android
                    elevation: 12,
                },

                tabBarItemStyle: {
                    flex: 1,
                    height: 52,
                    alignItems: "center",
                    justifyContent: "center",
                },

                tabBarIconStyle: {
                    width: 46,
                    height: 38,
                    alignSelf: "center",
                },

                tabBarActiveTintColor: "#FFFFFF",
                tabBarInactiveTintColor: "#737373",

                tabBarHideOnKeyboard: true,
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: "Discover",
                    tabBarIcon: tabIcon("map-outline", "map"),
                }}
            />

            <Tabs.Screen
                name="requests"
                options={{
                    title: "Likes",
                    tabBarIcon: tabIcon("heart-outline", "heart"),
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
                }}
            />

            <Tabs.Screen
                name="profile"
                options={{
                    title: "Profile",
                    tabBarIcon: tabIcon("person-outline", "person"),
                }}
            />
        </Tabs>
    );
}