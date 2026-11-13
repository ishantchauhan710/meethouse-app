import { distanceBetween } from "geofire-common";
import { Region } from "react-native-maps";
import { MapViewport } from "../services/db/userLocation";
import { LocationData } from "../types/app";
import { UserLocation } from "../types/db";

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

const PROXIMITY_METERS = 5;
const SPIDERFY_RADIUS_METERS = 4;

const METERS_PER_DEGREE_LAT = 111320;

/**
 * Groups users that are within PROXIMITY_METERS of each other and nudges
 * each one outward in a small circle around the group's center so they
 * no longer render on top of each other. Returns new objects with
 * adjusted latitude/longitude — original user data is untouched, so
 * onItemSelected still receives the real coordinates.
 *
 * When `previous` (the last returned array) is passed, entries whose
 * final coordinates, profile object and distance are unchanged are
 * returned as the SAME object references. Firestore snapshots rebuild
 * every location object on each update, so without this reuse every
 * emit looks like "everyone moved" and memoized markers re-render.
 */
export function spiderfyNearbyUsers(
    users: UserLocation[],
    previous: UserLocation[] = []
): UserLocation[] {
    const groups: UserLocation[][] = [];

    for (const user of users) {
        const existing = groups.find(
            (group) => metersBetween(group[0], user) < PROXIMITY_METERS
        );
        if (existing) {
            existing.push(user);
        } else {
            groups.push([user]);
        }
    }

    const previousById = new Map(previous.map((user) => [user.userId, user]));

    const result: UserLocation[] = [];

    // Reuses the previous entry's object reference when nothing about it
    // changed, so memoized markers see a stable identity across emits.
    const pushStable = (candidate: UserLocation) => {
        const previousEntry = previousById.get(candidate.userId);
        if (
            previousEntry &&
            previousEntry.latitude === candidate.latitude &&
            previousEntry.longitude === candidate.longitude &&
            previousEntry.user === candidate.user &&
            previousEntry.distance === candidate.distance
        ) {
            result.push(previousEntry);
        } else {
            result.push(candidate);
        }
    };

    for (const group of groups) {
        if (group.length === 1) {
            pushStable(group[0]);
            continue;
        }

        const center = groupCenter(group);
        const metersPerDegreeLng =
            METERS_PER_DEGREE_LAT * Math.cos((center.latitude * Math.PI) / 180);

        group.forEach((user, i) => {
            const angle = (2 * Math.PI * i) / group.length;
            const dLat = (SPIDERFY_RADIUS_METERS * Math.sin(angle)) / METERS_PER_DEGREE_LAT;
            const dLng = (SPIDERFY_RADIUS_METERS * Math.cos(angle)) / metersPerDegreeLng;

            pushStable({
                ...user,
                latitude: center.latitude + dLat,
                longitude: center.longitude + dLng,
            });
        });
    }

    return result;
}

function groupCenter(group: UserLocation[]) {
    const latitude =
        group.reduce((sum, u) => sum + u.latitude, 0) / group.length;
    const longitude =
        group.reduce((sum, u) => sum + u.longitude, 0) / group.length;
    return { latitude, longitude };
}

function metersBetween(a: UserLocation, b: UserLocation): number {
    // distanceBetween takes [lat, lng] pairs and returns kilometers
    const km = distanceBetween(
        [a.latitude, a.longitude],
        [b.latitude, b.longitude]
    );
    return km * 1000;
}


const DEFAULT_LATITUDE = 28.6139;
const DEFAULT_LONGITUDE = 77.2090;
const DEFAULT_DELTA = 0.05;

export function getDefaultViewport(
    latitude: number = DEFAULT_LATITUDE,
    longitude: number = DEFAULT_LONGITUDE,
    delta: number = DEFAULT_DELTA
): MapViewport {
    return {
        southWest: [latitude - delta / 2, longitude - delta / 2],
        northEast: [latitude + delta / 2, longitude + delta / 2],
        zoom: 15, // Default starting zoom level
    };
};