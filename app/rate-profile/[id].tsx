import RateProfileScreen from "@/src/screens/RateProfileScreen";
import { useLocalSearchParams } from "expo-router";

export default function RateProfile() {
    const { id, displayName } = useLocalSearchParams<{
        id: string;
        displayName: string;
    }>();
    return <RateProfileScreen profileOwnerId={id} displayName={displayName} />;
}