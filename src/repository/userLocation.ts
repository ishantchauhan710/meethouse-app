import { userLocationService } from "../services";
import { MapViewport } from "../services/db/userLocation";
import { LocationData } from "../types/app";
import { UserLocation } from "../types/db";

export async function updateUserLocation(
    userId: string,
    location: LocationData,
    visible: boolean
): Promise<void> {
    await userLocationService.updateUserLocation(
        userId,
        location,
        visible
    );
}

// Repository pass-through for the ghost-mode visibility flag.
export async function setUserLocationVisibility(
    userId: string,
    visible: boolean
): Promise<void> {
    await userLocationService.setUserLocationVisibility(
        userId,
        visible
    );
}

export async function getNearbyUsers(
    location: LocationData,
    radiusInM: number
): Promise<UserLocation[]> {
    return userLocationService.getNearbyUsers(
        location.latitude,
        location.longitude,
        radiusInM
    );
}

export function watchNearbyUsers(
    location: LocationData,
    radiusInM: number,
    onChange: (users: UserLocation[]) => void
): () => void {
    return userLocationService.watchNearbyUsers(
        location.latitude,
        location.longitude,
        radiusInM,
        onChange
    );
}

// Pass-through to the service; `anchor` is the discovery center (the
// user's own location) that the radius is measured from.
export function watchViewportUsers(
    viewport: MapViewport,
    onChange: (users: UserLocation[], totalCountInView: number) => void,
    radiusInM?: number,
    anchor?: [number, number],
    resultLimit?: number
): () => void {
    return userLocationService.watchViewportUsers(
        viewport,
        onChange,
        radiusInM,
        anchor,
        resultLimit
    );
}

export async function getUserLocation(userId: string): Promise<UserLocation | null> {
    return userLocationService.getUserLocation(userId);
}