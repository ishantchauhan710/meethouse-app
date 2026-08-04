import { useEffect, useState } from "react";
import { Region } from "react-native-maps";

import { DEFAULT_LOCATION } from "../lib/mock";
import { LocationData } from "../types/app";

export function useMapRegion(location: LocationData | null) {
    const [region, setRegion] = useState<Region>({
        latitude: DEFAULT_LOCATION.latitude,
        longitude: DEFAULT_LOCATION.longitude,
        latitudeDelta: DEFAULT_LOCATION.latitudeDelta,
        longitudeDelta: DEFAULT_LOCATION.longitudeDelta,
    });

    useEffect(() => {
        if (!location) return;

        setRegion((prev) => ({
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: location.latitudeDelta ?? prev.latitudeDelta,
            longitudeDelta: location.longitudeDelta ?? prev.longitudeDelta,
        }));
    }, [location]);

    return {
        region,
        setRegion,
    };
}