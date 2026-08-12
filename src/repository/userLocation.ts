import { userLocationService } from "../services";
import { LocationData } from "../types/app";
import { UserLocation } from "../types/db";

export async function updateUserLocation(
    userId: string,
    location: LocationData
): Promise<void> {
    await userLocationService.updateUserLocation(
        userId,
        location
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

export async function getUserLocation(userId: string): Promise<UserLocation | null> {
    return userLocationService.getUserLocation(userId);
}