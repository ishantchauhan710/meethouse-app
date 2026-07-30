import { View } from "react-native";
import Button from "../components/ui/Button";
import Text from "../components/ui/Text";
import { useAuthAction } from "../hooks/useAuthAction";
import { logout } from "../repository/auth";

export default function HomeScreen() {
    const { loading: loadingApp, run } = useAuthAction(
        "unauthenticated",
        "/login"
    );

    async function handleLogout() {
        await run(async () => {
            await logout();
            console.log("Logged out!");
        });
    }
    return (
        <View>
            <Text>
                Home
            </Text>
            <Button
                onPress={handleLogout}
                variant="ghost"
                className="mt-2"
            >
                Logout
            </Button>
        </View>
    )
}