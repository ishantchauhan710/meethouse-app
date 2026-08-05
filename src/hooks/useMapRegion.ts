import { useEffect, useState } from "react";
import { Region } from "react-native-maps";

import { LocationData } from "../types/app";

export const DEFAULT_LOCATION: LocationData = {
    latitude: 28.6139,
    longitude: 77.209,
};

export function useMapRegion(location: LocationData | null) {
    const [region, setRegion] = useState<Region>({
        latitude: DEFAULT_LOCATION.latitude,
        longitude: DEFAULT_LOCATION.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
    });

    useEffect(() => {
        if (!location) return;

        setRegion((prev) => ({
            ...prev,
            latitude: location.latitude,
            longitude: location.longitude,
        }));
    }, [location]);

    return {
        region,
        setRegion,
    };
}