import { View } from "react-native";

import LocationPermissionSheet from "../components/sheets/LocationPermissionSheet";
import Map from "../components/ui/Map";
import { useCurrentLocation } from "../hooks/useCurrentLocation";
import { useMapRegion } from "../hooks/useMapRegion";
import { useUserStore } from "../store/user";

export default function HomeScreen() {
    const { location, refresh, loading } = useCurrentLocation();
    const { user } = useUserStore();

    const { region, setRegion } = useMapRegion(location);


    return (
        <View className="flex-1">
            <Map
                region={region}
                currentUser={null}
                users={[]}
                onRegionChangeComplete={setRegion}
            />

            <LocationPermissionSheet
                alwaysOpen={!loading && !location}
                onAllow={refresh}
            />
        </View>
    );
}