import { geohashForLocation } from "geofire-common";
import { useEffect, useState } from "react";

import { userLocationRepository } from "../repository";
import {
  getLocationRefreshInterval,
  getNearbyRadius,
} from "../services/remoteConfig";
import { useUserStore } from "../store/user";
import { LocationData } from "../types/app";
import { UserLocation } from "../types/db";
import { useCurrentLocation } from "./useCurrentLocation";

export function useUserLocation() {
    const {
        location,
        loading,
        permissionGranted,
        refreshLocation,
        watchByTime,
        stopWatching,
        requestPermission,
    } = useCurrentLocation();

    const { user } = useUserStore();

    const interval = getLocationRefreshInterval();
    const nearbyRadius = getNearbyRadius();

    const [currentUserLocation, setCurrentUserLocation] =
        useState<UserLocation | null>(null);

    const [nearbyUsers, setNearbyUsers] = useState<UserLocation[]>([]);

    const [lastFetched, setLastFetched] = useState<Date | undefined>(undefined);

    async function updateLocation(
        uid: string,
        location: LocationData
    ) {
        const currentUser = useUserStore.getState().user;

        if (!currentUser || currentUser.id !== uid) {
            return;
        }

        await userLocationRepository.updateUserLocation(
            uid,
            location
        );

        setCurrentUserLocation({
            id: uid,
            userId: uid,
            latitude: location.latitude,
            longitude: location.longitude,
            geohash: geohashForLocation([
                location.latitude,
                location.longitude,
            ]),
            user: currentUser,
        });

        // Location was successfully uploaded/fetched
        setLastFetched(new Date());
    }

    // Initial upload
    useEffect(() => {
        if (!user || !location) {
            return;
        }

        void updateLocation(user.id, location);
    }, [user, location]);

    // Background updates
    useEffect(() => {
        if (!user || !permissionGranted) {
            stopWatching();
            return;
        }

        let cancelled = false;

        void watchByTime(
            interval,
            async (location) => {
                if (cancelled) {
                    return;
                }

                await updateLocation(user.id, location);
            }
        );

        return () => {
            cancelled = true;
            stopWatching();
        };
    }, [user, permissionGranted, interval]);

    // Nearby users
    useEffect(() => {
        if (!currentUserLocation) {
            return;
        }

        return userLocationRepository.watchNearbyUsers(
            {
                latitude: currentUserLocation.latitude,
                longitude: currentUserLocation.longitude,
            },
            nearbyRadius * 1000,
            (users) => {
                setNearbyUsers(
                    users.filter(
                        (u) =>
                            u.userId !==
                            currentUserLocation.userId
                    )
                );
            }
        );
    }, [currentUserLocation, nearbyRadius]);

    return {
        location,
        loading,
        permissionGranted,
        refreshLocation,
        currentUserLocation,
        nearbyUsers,
        lastFetched,
        requestPermission,
    };
}