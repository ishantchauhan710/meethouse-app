// app/(app)/index.tsx

import { useAuth } from "@/src/hooks/useAuth";
import { logout } from "@/src/repository/auth";
import { Button, Text, View } from "react-native";

export default function Index() {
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
        title="Logout"
        onPress={handleLogout}
      />
    </View>
  );
}