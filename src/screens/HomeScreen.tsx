import { geohashForLocation } from "geofire-common";
import { useEffect, useState } from "react";
import { View } from "react-native";

import LocationPermissionSheet from "../components/sheets/LocationPermissionSheet";
import Map from "../components/ui/Map";
import { useCurrentLocation } from "../hooks/useCurrentLocation";
import { useMapRegion } from "../hooks/useMapRegion";
import { userLocationRepository } from "../repository";
import { useUserStore } from "../store/user";
import { UserLocation } from "../types/db";

const INTERVAL = 5;

export default function HomeScreen() {
    const {
        location,
        loading,
        refreshLocation,
        watchByTime,
        stopWatching,
    } = useCurrentLocation();

    const { user } = useUserStore();

    const { region, setRegion } = useMapRegion(location);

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
                console.log("[Location] WATCHER RUNNING:", location);
                console.log("[Location] USER:", user.id);

                const uid = useUserStore.getState().user?.id;

                // Ignore stale callbacks
                if (!uid || uid !== user.id) {
                    return;
                }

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

        const unsubscribe =
            userLocationRepository.watchNearbyUsers(
                {
                    latitude: currentUserLocation.latitude,
                    longitude: currentUserLocation.longitude,
                },
                500,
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

        return unsubscribe;
    }, [currentUserLocation]);

    return (
        <View className="flex-1">
            <Map
                region={region}
                currentUserLocation={currentUserLocation}
                nearbyUsers={nearbyUsers}
                onRegionChangeComplete={setRegion}
            />

            <LocationPermissionSheet
                alwaysOpen={!loading && !location}
                onAllow={refreshLocation}
            />
        </View>
    );
}