import { useEffect, useRef, useState } from "react";

import { locationService } from "../services";
import { LocationWatcher } from "../services/location";
import { LocationData } from "../types/app";

type LocationCallback = (
    location: LocationData
) => void | Promise<void>;

export function useCurrentLocation() {
    const [location, setLocation] =
        useState<LocationData | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [permissionGranted, setPermissionGranted] =
        useState<boolean | null>(null);

    const subscription =
        useRef<LocationWatcher | null>(null);

    async function refreshLocation(
        callback?: LocationCallback
    ) {
        setLoading(true);

        try {
            const status =
                await locationService.getLocationStatus();

            setPermissionGranted(
                status.permissionGranted
            );

            if (
                !status.permissionGranted ||
                !status.servicesEnabled
            ) {
                setLocation(null);
                return;
            }

            const current =
                await locationService.getCurrentLocation();

            if (current) {
                setLocation(current);

                await callback?.(current);
            } else {
                setLocation(null);
            }
        } catch (error) {
            console.error(
                "Failed to get current location:",
                error
            );

            setLocation(null);
        } finally {
            setLoading(false);
        }
    }

    async function watchByDistance(
        distance: number,
        callback?: LocationCallback
    ) {
        try {
            const status =
                await locationService.getLocationStatus();

            setPermissionGranted(
                status.permissionGranted
            );

            if (
                !status.permissionGranted ||
                !status.servicesEnabled
            ) {
                return;
            }

            subscription.current =
                await locationService.watchLocationByDistance(
                    distance,
                    async (location) => {
                        setLocation(location);

                        try {
                            await callback?.(location);
                        } catch (error) {
                            console.error(
                                "Location callback failed:",
                                error
                            );
                        }
                    }
                );
        } catch (error) {
            console.error(
                "Failed to start location watcher:",
                error
            );
        }
    }

    async function watchByTime(
        seconds: number,
        callback?: LocationCallback
    ) {
        try {
            const status =
                await locationService.getLocationStatus();

            setPermissionGranted(
                status.permissionGranted
            );

            if (
                !status.permissionGranted ||
                !status.servicesEnabled
            ) {
                return;
            }

            subscription.current =
                await locationService.watchLocationByTime(
                    seconds,
                    async (location) => {
                        setLocation(location);

                        try {
                            await callback?.(location);
                        } catch (error) {
                            console.error(
                                "Location callback failed:",
                                error
                            );
                        }
                    }
                );
        } catch (error) {
            console.error(
                "Failed to start location watcher:",
                error
            );
        }
    }

    function stopWatching() {
        if (!subscription.current) {
            return;
        }

        locationService.stopLocationWatcher();
        subscription.current = null;
    }

    useEffect(() => {
        void refreshLocation();

        return () => {
            stopWatching();
        };
    }, []);

    async function requestPermission() {
        try {
            const status =
                await locationService.requestLocationPermission();

            setPermissionGranted(
                status.permissionGranted
            );

            if (status.permissionGranted) {
                await refreshLocation();
            } else {
                setLocation(null);
            }
        } catch (error) {
            console.error(
                "Failed to request location permission:",
                error
            );

            setPermissionGranted(false);
            setLocation(null);
        }
    }

    return {
        loading,
        location,
        permissionGranted,
        refreshLocation,
        watchByDistance,
        watchByTime,
        stopWatching,
        requestPermission,
    };
}