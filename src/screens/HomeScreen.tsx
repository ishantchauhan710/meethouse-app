import { View } from "react-native";

import * as Location from "expo-location";
import { useState } from "react";
import { Linking } from "react-native";
import MeetCard from "../components/home/MeetCard";
import LocationPermissionSheet from "../components/sheets/LocationPermissionSheet";
import Map from "../components/ui/Map";
import { useMapRegion } from "../hooks/useMapRegion";
import { useUserLocation } from "../hooks/useUserLocation";
import { showError, showSuccess } from "../lib/toast";
import { chatRequestRepository } from "../repository";
import { User, UserLocation } from "../types/db";

export default function HomeScreen() {
    const {
        location,
        loading,
        currentUserLocation,
        nearbyUsers,
        permissionGranted,
        requestPermission
    } = useUserLocation();

    const { region, setRegion } = useMapRegion(location);

    const [selectedUserLocation, setSelectedUserLocation] = useState<UserLocation | null>(null);


    async function sendChatRequest(user: User, message: string) {
        try {
            console.log("sendChatRequest", user, message);
            await chatRequestRepository.createChatRequest(user.id, message);
            showSuccess("Chat request sent");
        } catch (error: any) {
            console.error(error);
            showError("An unknown error occurred");
        }
    }

    async function handleLocationPermission() {
        const { status } =
            await Location.getForegroundPermissionsAsync();

        if (status === "denied") {
            await Linking.openSettings();
            return;
        }

        await requestPermission();
    }

    return (
        <View className="flex-1">
            <Map
                region={region}
                currentUserLocation={currentUserLocation}
                nearbyUsers={nearbyUsers}
                onRegionChangeComplete={setRegion}
                onItemSelected={setSelectedUserLocation}
            />

            <LocationPermissionSheet
                alwaysOpen={!loading && permissionGranted === false}
                onAllow={handleLocationPermission}
            />


            {selectedUserLocation && (<View className="absolute bottom-0 left-0 right-0 z-10">
                <MeetCard onChatRequest={sendChatRequest} user={selectedUserLocation} onClose={() => setSelectedUserLocation(null)} distance="33m" />
            </View>)}

        </View>
    );
}