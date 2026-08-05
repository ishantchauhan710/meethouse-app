import { geohashForLocation } from "geofire-common";
import { useEffect, useState } from "react";

import { userLocationRepository } from "../repository";
import { useUserStore } from "../store/user";
import { UserLocation } from "../types/db";
import { useCurrentLocation } from "./useCurrentLocation";

const INTERVAL = 30;

export function useUserLocation() {
    const {
        location,
        loading,
        refreshLocation,
        watchByTime,
        stopWatching,
    } = useCurrentLocation();

    const { user } = useUserStore();

    const [currentUserLocation, setCurrentUserLocation] =
        useState<UserLocation | null>(null);

    const [nearbyUsers, setNearbyUsers] = useState<UserLocation[]>([]);

    // Initial upload
    useEffect(() => {
        if (!location || !user) return;

        const current: UserLocation = {
            id: user.id,
            userId: user.id,
            latitude: location.latitude,
            longitude: location.longitude,
            geohash: geohashForLocation([
                location.latitude,
                location.longitude,
            ]),
            user,
        };

        setCurrentUserLocation(current);

        void userLocationRepository.updateUserLocation(
            user.id,
            location
        );
    }, [location, user]);

    // Start watcher
    useEffect(() => {
        if (!user) {
            stopWatching();
            return;
        }

        let cancelled = false;

        const start = async () => {
            await watchByTime(INTERVAL, async (location) => {
                if (cancelled) return;

                const uid = useUserStore.getState().user?.id;

                if (!uid || uid !== user.id) return;

                await userLocationRepository.updateUserLocation(
                    uid,
                    location
                );

                if (cancelled) return;

                setCurrentUserLocation({
                    id: uid,
                    userId: uid,
                    latitude: location.latitude,
                    longitude: location.longitude,
                    geohash: geohashForLocation([
                        location.latitude,
                        location.longitude,
                    ]),
                    user: useUserStore.getState().user!,
                });
            });
        };

        void start();

        return () => {
            cancelled = true;
            stopWatching();
        };
    }, [user]);

    // Nearby users
    useEffect(() => {
        if (!currentUserLocation) return;

        return userLocationRepository.watchNearbyUsers(
            {
                latitude: currentUserLocation.latitude,
                longitude: currentUserLocation.longitude,
            },
            500,
            (users) => {
                setNearbyUsers(
                    users.filter(
                        (u) =>
                            u.userId !== currentUserLocation.userId
                    )
                );
            }
        );
    }, [currentUserLocation]);

    return {
        location,
        loading,
        refreshLocation,
        currentUserLocation,
        nearbyUsers,
    };
}