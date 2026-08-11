import { useState } from "react";
import { View } from "react-native";

import InitialLocationLoader from "../components/home/InitialLocationLoader";
import MeetCard from "../components/home/MeetCard";
import NearbyUsersHeader from "../components/home/NearbyUsersHeader";
import LocationPermissionSheet from "../components/sheets/LocationPermissionSheet";
import Map from "../components/ui/Map";

import { useMapRegion } from "../hooks/useMapRegion";
import { useUserLocation } from "../hooks/useUserLocation";

import { useHomeLocation } from "../hooks/home/useHomeLocation";
import { UserLocation } from "../types/db";

export default function HomeScreen() {
    const {
        location,
        loading,
        loadingLocation,
        currentUserLocation,
        nearbyUsers,
        permissionGranted,
        requestPermission,
        lastFetched,
    } = useUserLocation();

    const { region, setRegion } = useMapRegion(location);

    const {
        initialLocationLoading,
        refreshing,
        handleRefresh,
        handleLocationPermission,
        sendChatRequest,
    } = useHomeLocation({
        loading,
        loadingLocation,
        permissionGranted,
        requestPermission,
    });

    const [selectedUserLocation, setSelectedUserLocation] =
        useState<UserLocation | null>(null);

    return (
        <View className="flex-1">
            <Map
                region={region}
                currentUserLocation={currentUserLocation}
                nearbyUsers={nearbyUsers}
                onRegionChangeComplete={setRegion}
                onItemSelected={setSelectedUserLocation}
            />

            <InitialLocationLoader
                visible={
                    initialLocationLoading &&
                    permissionGranted !== false
                }
            />

            {permissionGranted && (
                <NearbyUsersHeader
                    count={nearbyUsers.length}
                    lastFetched={lastFetched}
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                />
            )}

            <LocationPermissionSheet
                alwaysOpen={
                    !loading &&
                    permissionGranted === false
                }
                onAllow={handleLocationPermission}
            />

            {selectedUserLocation && (
                <View className="absolute bottom-0 left-0 right-0 z-10">
                    <MeetCard
                        user={selectedUserLocation}
                        distance="33m"
                        onChatRequest={sendChatRequest}
                        onClose={() =>
                            setSelectedUserLocation(null)
                        }
                    />
                </View>
            )}
        </View>
    );
}