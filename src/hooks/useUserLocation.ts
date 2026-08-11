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

    const [loadingLocation, setLoadingLocation] =
        useState(false);

    const [nearbyUsers, setNearbyUsers] =
        useState<UserLocation[]>([]);

    const [lastFetched, setLastFetched] =
        useState<Date | undefined>(undefined);

    async function updateLocation(
        uid: string,
        location: LocationData
    ) {
        const currentUser =
            useUserStore.getState().user;

        if (!currentUser || currentUser.id !== uid) {
            return;
        }

        const userLocation: UserLocation = {
            id: uid,
            userId: uid,
            latitude: location.latitude,
            longitude: location.longitude,
            geohash: geohashForLocation([
                location.latitude,
                location.longitude,
            ]),
            user: currentUser,
        };

        // Update map immediately
        setCurrentUserLocation(userLocation);

        // Upload to database
        await userLocationRepository.updateUserLocation(
            uid,
            location
        );

        setLastFetched(new Date());
    }

    // --------------------------------------------------
    // Initial / changed location
    // --------------------------------------------------

    useEffect(() => {
        let cancelled = false;

        async function initializeLocation() {
            if (!user || !location) {
                return;
            }

            try {
                setLoadingLocation(true);

                await updateLocation(
                    user.id,
                    location
                );
            } catch (error) {
                console.error(
                    "Failed to initialize location:",
                    error
                );
            } finally {
                if (!cancelled) {
                    setLoadingLocation(false);
                }
            }
        }

        void initializeLocation();

        return () => {
            cancelled = true;
        };
    }, [user, location]);

    // --------------------------------------------------
    // Background location updates
    // --------------------------------------------------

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

                try {
                    await updateLocation(
                        user.id,
                        location
                    );
                } catch (error) {
                    console.error(
                        "Failed to update location:",
                        error
                    );
                }
            }
        );

        return () => {
            cancelled = true;
            stopWatching();
        };
    }, [
        user,
        permissionGranted,
        interval,
    ]);

    // --------------------------------------------------
    // Nearby users
    // --------------------------------------------------

    useEffect(() => {
        if (!currentUserLocation) {
            setNearbyUsers([]);
            return;
        }

        return userLocationRepository.watchNearbyUsers(
            {
                latitude:
                    currentUserLocation.latitude,
                longitude:
                    currentUserLocation.longitude,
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
    }, [
        currentUserLocation,
        nearbyRadius,
    ]);

    return {
        location,
        loading,
        loadingLocation,
        permissionGranted,

        refreshLocation,

        currentUserLocation,
        nearbyUsers,
        lastFetched,

        requestPermission,
    };
}