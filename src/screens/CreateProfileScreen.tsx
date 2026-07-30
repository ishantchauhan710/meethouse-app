import { View } from "react-native";
import Button from "../components/ui/Button";
import Text from "../components/ui/Text";
import { useAuth } from "../hooks/useAuth";
import { useAuthAction } from "../hooks/useAuthAction";
import { logout } from "../repository/auth";

export default function CreateProfileScreen() {
  const { user } = useAuth();

  const { loading, run } = useAuthAction(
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
      <Text>Create Profile</Text>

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
          loading={loading}
          onPress={handleLogout}
        >
          Logout
        </Button>
      </View>
    </View>
  );
}