import { useAuth } from "@/src/hooks/useAuth";
import * as userRepository from "@/src/repository/user";
import { router } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

export default function Index() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      console.log("No user");
      return;
    }

    (async () => {
      try {
        const exists = await userRepository.userExists(user.uid);

        router.replace(exists ? "/home" : "/create-profile");
      } catch (error) {
        console.error(error);
      }
    })();
  }, [user]);

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <ActivityIndicator size="large" />
    </View>
  );
}