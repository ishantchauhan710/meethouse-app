import AppScreen from "@/src/components/ui/AppScreenOld";
import { View } from "react-native";

export default function Index() {
  // Auth Provider will handle redirection based on firebase auth change
  return (
    <AppScreen loading={true}>
      <View className="flex-1 items-center justify-center"></View>
    </AppScreen>
  );
}