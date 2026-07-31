import { useRef, useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import MapView, { PROVIDER_GOOGLE } from "react-native-maps";
import MeetCard from "../components/home/MeetCard";
import LocationPermissionSheet from "../components/sheets/LocationPermissionSheet";
import Pressable from "../components/ui/Pressable";
import Text from "../components/ui/Text";
import { useCurrentLocation } from "../hooks/useCurrentLocation";
import { DEFAULT_LOCATION, getMockNearbyUsers } from "../lib/mock";
import { showSuccess } from "../lib/toast";
import { User } from "../types/user";

export default function HomeScreen() {
    const { location, refresh, loading } = useCurrentLocation();
    const nearbyUsers = getMockNearbyUsers();

    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [distance, setDistance] = useState<string | null>(null);
    const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>({});

    const mapRef = useRef<MapView>(null);

    const [mapReady, setMapReady] = useState(false);

    const updatePositions = async () => {
        if (!mapReady || !mapRef.current) return;

        const newPositions: Record<string, { x: number; y: number }> = {};

        for (const { user, presence } of nearbyUsers) {
            const point = await mapRef.current.pointForCoordinate({
                latitude: presence.latitude,
                longitude: presence.longitude,
            });

            newPositions[user.id] = point;
        }

        setPositions(newPositions);
    };

    const selectUser = (user: User, distance: string) => {
        setSelectedUser(user);
        setDistance(distance);
    };

    const clearUser = () => {
        setSelectedUser(null);
        setDistance(null);
    };



    return (
        <View className="flex-1">
            <MapView
                ref={mapRef}
                provider={PROVIDER_GOOGLE}
                style={StyleSheet.absoluteFillObject}
                showsCompass={false}
                showsScale={false}
                showsTraffic={false}
                showsBuildings
                showsUserLocation={!!location}
                showsMyLocationButton={false}
                toolbarEnabled={false}
                region={DEFAULT_LOCATION as any}
                onRegionChange={updatePositions}
                onRegionChangeComplete={updatePositions}
                onMapReady={() => {
                    setMapReady(true);
                    requestAnimationFrame(updatePositions);
                }}
            />

            {/* Overlay markers manually */}
            {nearbyUsers.map(({ user }, index) => {
                const point = positions[user.id];
                if (!point) return null;

                // Example distances — you can compute dynamically if needed
                const distances = ["120 m", "280 m", "430 m"];
                const distanceLabel = distances[index % distances.length];

                return (
                    <Pressable
                        key={user.id}
                        onPress={() => selectUser(user, distanceLabel)}
                        style={{
                            position: "absolute",
                            left: point.x - 37,
                            top: point.y - 37,
                            alignItems: "center",
                        }}
                    >
                        <Image
                            source={{ uri: user.profilePictureUrl }}
                            style={{
                                width: 74,
                                height: 74,
                                borderRadius: 37,
                                borderWidth: 2,
                                borderColor: "#6B7280",
                                backgroundColor: "#E5E7EB",
                            }}
                        />

                        <View
                            style={{
                                marginTop: 4,
                                paddingHorizontal: 6,
                                paddingVertical: 2,
                                borderRadius: 10,
                                backgroundColor: "rgba(0,0,0,0.7)",
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: 11,
                                    fontWeight: "600",
                                    color: "white",
                                }}
                            >
                                {distanceLabel}
                            </Text>
                        </View>
                    </Pressable>
                );
            })}


            <View className="absolute bottom-0 left-0 right-0 w-full">
                {selectedUser && distance && (
                    <MeetCard user={selectedUser} distance={distance} onMeetRequest={() => {
                        showSuccess("Meet request sent!");
                        clearUser();
                    }} onClose={() => setSelectedUser(null)} />
                )}
            </View>

            <LocationPermissionSheet alwaysOpen={!loading && !location} onAllow={refresh} />
        </View>
    );
}
