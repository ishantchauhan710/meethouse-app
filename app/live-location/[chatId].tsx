import LiveLocationMapScreen from "@/src/screens/LiveLocationMapScreen";
import { useLocalSearchParams } from "expo-router";

export default function LiveLocation() {
    const { chatId } = useLocalSearchParams<{
        chatId: string;
    }>();
    return <LiveLocationMapScreen chatId={chatId} />;
}