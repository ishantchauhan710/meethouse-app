import GhostModeScreen from "@/src/screens/GhostModeScreen";
import HomeScreen from "@/src/screens/HomeScreen";
import { useUserStore } from "@/src/store/user";

export default function Home() {
    const user = useUserStore((state) => state.user);
    return (
        <>
            {user?.ghostMode ? <GhostModeScreen /> : <HomeScreen />}
        </>
    )
}