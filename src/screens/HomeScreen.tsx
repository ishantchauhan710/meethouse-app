import { View } from "react-native";
import LocationPermissionSheet from "../components/sheets/LocationPermissionSheet";
import AppScreen from "../components/ui/AppScreen";
import { useAuthAction } from "../hooks/useAuthAction";
import { authRepository } from "../repository";

export default function HomeScreen() {
    const { run } = useAuthAction(
        "unauthenticated",
        "/login"
    );

    async function handleLogout() {
        await run(async () => {
            await authRepository.logout();
        });
    }

    return (
        <AppScreen scrollable={false}>
            <View>

                <LocationPermissionSheet
                    alwaysOpen={true}
                    onAllow={() => { }}
                />
            </View>
        </AppScreen>
    );
}