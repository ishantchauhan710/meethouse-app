import ViewProfileScreen from "@/src/screens/ViewProfileScreen";
import { useLocalSearchParams } from "expo-router";

export default function Profile() {
  const { id } = useLocalSearchParams<{
    id: string;
  }>();

  return (
    <ViewProfileScreen
      id={id}
    />
  );
}