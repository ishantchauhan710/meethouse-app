import { showError, showSuccess } from "@/src/lib/toast";
import { chatRequestRepository } from "@/src/repository";

import * as Location from "expo-location";
import { geohashForLocation } from "geofire-common";
import { useCallback, useEffect, useRef, useState } from "react";
import { Linking } from "react-native";

import { userLocationRepository } from "../../repository";
import {
    getLocationRefreshInterval,
    getNearbyRadius,
} from "../../services/remoteConfig";
import { useUserStore } from "../../store/user";
import { LocationData } from "../../types/app";
import { User, UserLocation } from "../../types/db";
import { useCurrentLocation } from "../useCurrentLocation";

export function useHomeLocation() {
    const {
        location,
        loading,
        permissionGranted,
        refreshLocation,
        startWatching,
        stopWatching,
        requestPermission,
    } = useCurrentLocation();

    const { user } = useUserStore();

    const refreshInterval = getLocationRefreshInterval();
    const nearbyRadius = getNearbyRadius();

    const [
        currentUserLocation,
        setCurrentUserLocation,
    ] = useState<UserLocation | null>(null);

    const [nearbyUsers, setNearbyUsers] =
        useState<UserLocation[]>([]);

    const [refreshing, setRefreshing] =
        useState(false);

    const [lastFetched, setLastFetched] =
        useState<Date>();

    const [initialLoading, setInitialLoading] =
        useState(true);

    // Prevent the initial location request
    // from running more than once.
    const initialLoadStarted = useRef(false);

    // ---------------------------------------------------------------------------
    // Save Location
    // ---------------------------------------------------------------------------

    const saveLocation = useCallback(
        async (
            uid: string,
            location: LocationData
        ) => {
            const currentUser =
                useUserStore.getState().user;

            if (
                !currentUser ||
                currentUser.id !== uid
            ) {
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

            // Update map immediately.
            setCurrentUserLocation(
                userLocation
            );

            setLastFetched(new Date());

            // Save in background.
            try {
                await userLocationRepository.updateUserLocation(
                    uid,
                    location
                );
            } catch (error) {
                console.error(
                    "Failed to save user location:",
                    error
                );
            }
        },
        []
    );

    // ---------------------------------------------------------------------------
    // Initial Location
    // ---------------------------------------------------------------------------

    useEffect(() => {
        if (
            !user ||
            initialLoadStarted.current
        ) {
            return;
        }

        initialLoadStarted.current = true;

        const loadInitialLocation =
            async () => {
                try {
                    await refreshLocation(
                        (newLocation) => {
                            void saveLocation(
                                user.id,
                                newLocation
                            );
                        }
                    );
                } catch (error) {
                    console.error(
                        "Failed to load initial location:",
                        error
                    );
                } finally {
                    setInitialLoading(false);
                }
            };

        void loadInitialLocation();
    }, [
        user,
        refreshLocation,
        saveLocation,
    ]);

    // ---------------------------------------------------------------------------
    // Location Watcher
    // ---------------------------------------------------------------------------

    useEffect(() => {
        if (
            !user ||
            permissionGranted !== true
        ) {
            stopWatching();
            return;
        }

        void startWatching(
            refreshInterval,
            (newLocation) => {
                void saveLocation(
                    user.id,
                    newLocation
                );
            }
        );

        return stopWatching;
    }, [
        user,
        permissionGranted,
        refreshInterval,
        startWatching,
        stopWatching,
        saveLocation,
    ]);

    // ---------------------------------------------------------------------------
    // Nearby Users
    // ---------------------------------------------------------------------------

    const nearbyListenerLocation =
        useRef<{
            latitude: number;
            longitude: number;
        } | null>(null);

    useEffect(() => {
        if (!currentUserLocation) {
            return;
        }

        const latitude =
            currentUserLocation.latitude;

        const longitude =
            currentUserLocation.longitude;

        const previous =
            nearbyListenerLocation.current;

        /*
         * Don't recreate the listener if the user
         * has barely moved.
         *
         * This prevents:
         *
         * location update
         *      ↓
         * new listener
         *      ↓
         * nearby users reload
         *      ↓
         * location update
         *      ↓
         * new listener
         *
         * from happening repeatedly.
         */
        if (
            previous &&
            Math.abs(
                previous.latitude - latitude
            ) < 0.0001 &&
            Math.abs(
                previous.longitude - longitude
            ) < 0.0001
        ) {
            return;
        }

        nearbyListenerLocation.current = {
            latitude,
            longitude,
        };

        const unsubscribe =
            userLocationRepository.watchNearbyUsers(
                {
                    latitude,
                    longitude,
                },
                nearbyRadius * 1000,
                (users) => {
                    setNearbyUsers(
                        users.filter(
                            (nearbyUser) =>
                                nearbyUser.userId !==
                                currentUserLocation.userId
                        )
                    );
                }
            );

        return unsubscribe;
    }, [
        currentUserLocation,
        nearbyRadius,
    ]);

    // ---------------------------------------------------------------------------
    // Manual Refresh
    // ---------------------------------------------------------------------------

    const handleRefresh = useCallback(
        async () => {
            if (
                refreshing ||
                !user
            ) {
                return;
            }

            try {
                setRefreshing(true);

                await refreshLocation(
                    (newLocation) => {
                        void saveLocation(
                            user.id,
                            newLocation
                        );
                    }
                );
            } catch (error) {
                console.error(
                    "Failed to refresh location:",
                    error
                );

                showError(
                    "Couldn't refresh nearby users"
                );
            } finally {
                setRefreshing(false);
            }
        },
        [
            refreshing,
            user,
            refreshLocation,
            saveLocation,
        ]
    );

    // ---------------------------------------------------------------------------
    // Permission
    // ---------------------------------------------------------------------------

    const handleLocationPermission =
        useCallback(async () => {
            try {
                const { status } =
                    await Location.getForegroundPermissionsAsync();

                if (
                    status === "denied"
                ) {
                    await Linking.openSettings();
                    return;
                }

                await requestPermission();
            } catch (error) {
                console.error(
                    "Failed to handle location permission:",
                    error
                );

                showError(
                    "Couldn't access location settings"
                );
            }
        }, [requestPermission]);

    // ---------------------------------------------------------------------------
    // Chat Request
    // ---------------------------------------------------------------------------

    const sendChatRequest = useCallback(
        async (
            user: User,
            message: string
        ) => {
            try {
                await chatRequestRepository.createChatRequest(
                    user.id,
                    message
                );

                showSuccess(
                    "Chat request sent"
                );
            } catch (error) {
                console.error(
                    "Failed to send chat request:",
                    error
                );

                showError(
                    "An unknown error occurred"
                );
            }
        },
        []
    );

    // ---------------------------------------------------------------------------
    // Return
    // ---------------------------------------------------------------------------

    return {
        location,
        currentUserLocation,
        nearbyUsers,

        permissionGranted,

        initialLocationLoading:
            permissionGranted !== false &&
            initialLoading,

        refreshing,
        lastFetched,

        handleRefresh,
        handleLocationPermission,
        sendChatRequest,
    };
}