import { useAuth } from "@/src/hooks/useAuth";
import * as userRepository from "@/src/repository/user";
import { AuthUser } from "@/src/types/auth";
import { router } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

export default function Index() {
  const { user, loading } = useAuth();

  const handleAccountCreation = async (user: AuthUser) => {
    try {
      const exists = await userRepository.userExists(user.uid)

      if (exists) {
        console.log("User DB record already exists");
        router.replace("/home");
      } else {
        console.log("User DB record does not exist");
        router.replace("/create-profile");
      }
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    if (loading) return;

    // Here loading = false & we have user data
    if (!user) {
      // User is not logged in
      router.replace("/login");
      return;
    }

    // User is logged in
    handleAccountCreation(user);

  }, [loading, user]);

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