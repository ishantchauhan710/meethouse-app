import AppScreen from "../components/ui/AppScreen";
import Button from "../components/ui/Button";
import { authRepository } from "../repository";

export default function ProfileScreen() {


    async function handleLogout() {
        await authRepository.logout();
    }


    return (
        <AppScreen>
            <Button
                className="mt-2"
                onPress={handleLogout}
            >
                Logout
            </Button>
        </AppScreen>
    );
}