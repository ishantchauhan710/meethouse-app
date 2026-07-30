import { Button, View } from "react-native";
import { loginWithGoogle } from "../repository/authRepository";

export default function AuthScreen() {
  async function handleLogin() {
    try {
      const credential = await loginWithGoogle();

      console.log("Logged in!");
      console.log(credential.user);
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
      }}
    >
      <Button
        title="Continue with Google"
        onPress={handleLogin}
      />
    </View>
  );
}