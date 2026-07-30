import { View } from "react-native";
import Button from "../components/ui/Button";
import Text from "../components/ui/Text";
import { useAuth } from "../hooks/useAuth";
import { logout } from "../repository/auth";

export default function CreateProfileScreen() {
    const { user } = useAuth();

    async function handleLogout() {
        try {
            await logout();
            console.log("Logged out!");
        } catch (error) {
            console.error(error);
        }
    }
    return (
        <View>
            <Text>
                Create Profile
            </Text>
            <View
                style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                    gap: 16,
                }}
            >
                <Text>Home</Text>

                <Text>{user?.displayName}</Text>

                <Button
                    onPress={handleLogout}
                >
                    Logout
                </Button>
            </View>
        </View>
    )
}

