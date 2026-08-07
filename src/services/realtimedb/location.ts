import {
    getDatabase,
    onDisconnect,
    onValue,
    ref,
    remove,
    serverTimestamp,
    set,
} from "@react-native-firebase/database";

import { LocationData } from "@/src/types/app";
import { User } from "@/src/types/db";

const db = getDatabase();

const LIVE_LOCATION_COLLECTION = "live_locations";

export async function updateLiveLocation(
    chatId: string,
    user: User,
    location: LocationData
) {
    const locationRef = ref(
        db,
        `${LIVE_LOCATION_COLLECTION}/${chatId}/${user.id}`
    );

    await onDisconnect(locationRef).remove();

    await set(locationRef, {
        userId: user.id,
        displayName: user.displayName,
        profilePictureUrl: user.profilePictureUrl ?? null,

        latitude: location.latitude,
        longitude: location.longitude,

        updatedAt: serverTimestamp(),
    });
}

export function removeLiveLocation(
    chatId: string,
    userId: string
) {
    return remove(
        ref(
            db,
            `${LIVE_LOCATION_COLLECTION}/${chatId}/${userId}`
        )
    );
}

export function subscribeToLiveLocations(
    chatId: string,
    callback: (locations: Record<string, LiveLocation>) => void
) {
    const locationRef = ref(
        db,
        `${LIVE_LOCATION_COLLECTION}/${chatId}`
    );

    return onValue(locationRef, (snapshot) => {
        callback(snapshot.val() ?? {});
    });
}

export type LiveLocation = {
    userId: string;
    displayName: string;
    profilePictureUrl?: string | null;

    latitude: number;
    longitude: number;

    updatedAt: number;
};