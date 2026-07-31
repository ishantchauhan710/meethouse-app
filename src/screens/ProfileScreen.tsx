import AppScreen from "../components/ui/AppScreen";
import Button from "../components/ui/Button";
import { useAuthAction } from "../hooks/useAuthAction";
import { authRepository } from "../repository";

export default function ProfileScreen() {
    const { loading: loadingApp, run } = useAuthAction(
        "unauthenticated",
        "/login"
    );

    async function handleLogout() {
        await run(async () => {
            await authRepository.logout();
            console.log("Logged out!");
        });
    }


    return (
        <AppScreen>
            <Button
                loading={loadingApp}
                onPress={handleLogout}
                className="mt-2"
            >
                Logout
            </Button>
        </AppScreen>
    );
}