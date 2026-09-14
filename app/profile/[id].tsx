import ViewProfileScreen from "@/src/screens/ViewProfileScreen";
import { useLocalSearchParams } from "expo-router";

export default function Profile() {
  const { id, isBot } = useLocalSearchParams<{
    id: string;
    isBot?: string;
  }>();

  const bot = isBot === "true";

  return (
    <ViewProfileScreen
      id={id}
      isBot={bot}
    />
  );
}