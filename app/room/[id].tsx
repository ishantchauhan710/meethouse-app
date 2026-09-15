import RoomScreen from "@/src/screens/RoomScreen";
import { useLocalSearchParams } from "expo-router";


export default function Room() {
    const { id, } = useLocalSearchParams<{
        id: string;
    }>();
    return <RoomScreen id={id} />;
}