import { Region } from "react-native-maps";
import { LocationData } from "../types/app";

export const DEFAULT_LOCATION: LocationData = {
    latitude: 28.6139,
    longitude: 77.209,
};

export const getMapRegion = (location: LocationData | null): Region => ({
    latitude: location?.latitude ?? DEFAULT_LOCATION.latitude,
    longitude: location?.longitude ?? DEFAULT_LOCATION.longitude,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
});

export const formatDistance = (meters: string) => {
    let m = parseInt(meters) || 0;
    if (m < 1000) {
        return `${Math.round(m)}m away`;
    }

    return `${(m / 1000).toFixed(1)}km away`;
};