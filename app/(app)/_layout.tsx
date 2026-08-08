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
                    color={focused ? "#FF5C7A" : "#777783"}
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

                    backgroundColor: "#111116",

                    borderTopWidth: 1,
                    borderTopColor: "#24242B",

                    paddingTop: 8,
                    paddingBottom: 8,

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