import { router } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";
import Button from "../components/ui/Button";
import Text from "../components/ui/Text";
import { useAuth } from "../hooks/useAuth";
import { logout } from "../repository/auth";

export default function CreateProfileScreen() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (loading && !user) {
      setLoading(false);
      router.replace("/login");
    }
  }, [loading, user]);

  async function handleLogout() {
    if (loading) return;

    try {
      setLoading(true);

      await logout();

      console.log("Logged out!");
      // Wait for onAuthStateChanged.
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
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

        <Button onPress={handleLogout}>
          Logout
        </Button>
      </View>
    </View>
  );
}