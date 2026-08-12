import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { View } from "react-native";

import MeetCard from "../components/home/ChatCard";
import InitialLocationLoader from "../components/home/InitialLocationLoader";
import NearbyUsersHeader from "../components/home/NearbyUsersHeader";
import LocationPermissionSheet from "../components/sheets/LocationPermissionSheet";
import Map from "../components/ui/Map";

import { useHomeLocation } from "../hooks/home/useHomeLocation";
import { useMapRegion } from "../hooks/useMapRegion";

import { UserLocation } from "../types/db";

export default function HomeScreen() {
    const {
        location,
        currentUserLocation,
        nearbyUsers,

        permissionGranted,
        initialLocationLoading,

        refreshing,
        lastFetched,

        handleRefresh,
        handleLocationPermission,
        sendChatRequest,
    } = useHomeLocation();

    const {
        region,
        setRegion,
    } = useMapRegion(location);

    const [
        selectedUserLocation,
        setSelectedUserLocation,
    ] = useState<UserLocation | null>(null);

    // Prevent the first focus event from
    // triggering a second location refresh.
    const hasFocusedOnce = useRef(false);

    // Refresh location when returning to Home.
    useFocusEffect(
        useCallback(() => {
            if (!hasFocusedOnce.current) {
                hasFocusedOnce.current = true;
                return;
            }

            if (permissionGranted !== true) {
                return;
            }

            void handleRefresh();
        }, [
            permissionGranted,
            handleRefresh,
        ])
    );

    return (
        <View className="flex-1">
            <Map
                region={region}
                currentUserLocation={
                    currentUserLocation
                }
                nearbyUsers={nearbyUsers}
                onRegionChangeComplete={
                    setRegion
                }
                onItemSelected={
                    setSelectedUserLocation
                }
            />

            <InitialLocationLoader
                visible={
                    initialLocationLoading
                }
            />

            {permissionGranted && (
                <NearbyUsersHeader
                    count={
                        nearbyUsers.length
                    }
                    lastFetched={
                        lastFetched
                    }
                    refreshing={
                        refreshing
                    }
                    onRefresh={
                        handleRefresh
                    }
                />
            )}

            <LocationPermissionSheet
                alwaysOpen={
                    permissionGranted === false
                }
                onAllow={
                    handleLocationPermission
                }
            />

            {selectedUserLocation && (
                <View className="absolute bottom-0 left-0 right-0 z-10">
                    <MeetCard
                        user={
                            selectedUserLocation
                        }
                        distance="33m"
                        onChatRequest={
                            sendChatRequest
                        }
                        onClose={() =>
                            setSelectedUserLocation(
                                null
                            )
                        }
                    />
                </View>
            )}
        </View>
    );
}