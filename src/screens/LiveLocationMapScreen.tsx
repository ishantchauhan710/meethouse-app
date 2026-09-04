import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import MapView from "react-native-maps";

import {
    checkLocationPermissions,
    getCurrentLocation,
} from "@/src/services/location";

import {
    LiveLocation,
    removeLiveLocation,
    subscribeToLiveLocations,
    updateLiveLocation,
} from "@/src/services/realtimedb/location";

import {
    stopLocationWatcher,
    watchLocationByTime,
} from "@/src/services/locationOld";

import { useAuthStore } from "@/src/store/auth";
import { useUserStore } from "@/src/store/user";

import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import UserMarker from "../components/ui/UserMarker";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import InitialLocationLoader from "../components/home/InitialLocationLoader";
import { useTheme } from "../providers/ThemeProvider";
import { User } from "../types/db";
import { getMapRegion } from "../util/location";

type Props = {
    chatId: string;
};

export default function LiveLocationMapScreen({
    chatId,
}: Props) {
    const uid = useAuthStore((s) => s.authUser!.uid);
    const user = useUserStore((s) => s.user);

    const [locations, setLocations] = useState<
        Record<string, LiveLocation>
    >({});

    const [loading, setLoading] = useState(true);

    const myLocation = locations[uid] ?? null;

    const [region, setRegion] = useState(() =>
        getMapRegion(null)
    );

    /**
     * Subscribe to live locations
     */
    useEffect(() => {
        const unsubscribe =
            subscribeToLiveLocations(
                chatId,
                setLocations
            );

        return unsubscribe;
    }, [chatId]);

    /**
     * Start location sharing
     */
    useEffect(() => {
        if (!user) return;

        let mounted = true;

        const startLocationSharing = async () => {
            try {
                setLoading(true);

                // Check permission + GPS
                const permission =
                    await checkLocationPermissions();

                if (!permission.success) {
                    if (mounted) {
                        setLoading(false);
                    }

                    return;
                }

                // Get location immediately
                const location =
                    await getCurrentLocation();

                if (!mounted) return;

                // Publish immediately
                await updateLiveLocation(
                    chatId,
                    user,
                    location
                );

                if (!mounted) return;

                // Initial location is now ready
                setLoading(false);

                // Continue updating location
                watchLocationByTime(
                    3,
                    (location) => {
                        updateLiveLocation(
                            chatId,
                            user,
                            location
                        );
                    }
                );
            } catch (error) {
                console.error(
                    "Failed to start live location:",
                    error
                );

                if (mounted) {
                    setLoading(false);
                }
            }
        };

        startLocationSharing();

        return () => {
            mounted = false;

            stopLocationWatcher();

            removeLiveLocation(
                chatId,
                uid
            );
        };
    }, [chatId, uid, user]);

    /**
     * Center map on initial location
     */
    useEffect(() => {
        if (!myLocation) return;

        setRegion(
            getMapRegion(myLocation)
        );
    }, [myLocation]);

    const markers = useMemo(
        () => Object.values(locations),
        [locations]
    );

    const theme = useTheme()

    return (
        <View className="flex-1">
            <MapView
                style={{ flex: 1 }}
                region={region}
                onRegionChangeComplete={setRegion}
                showsUserLocation={false}
                // showsCompass={false}
                // showsScale={false}
                // showsTraffic={false}
                // toolbarEnabled={false}

                // showsUserLocation={false}
                showsMyLocationButton={false}
                // showsCompass
                showsScale
                showsTraffic={false}
                showsBuildings
                showsIndoors
                showsIndoorLevelPicker
                toolbarEnabled
                zoomEnabled
                zoomControlEnabled
                rotateEnabled
                scrollEnabled
                pitchEnabled
                loadingEnabled
                loadingIndicatorColor={theme.primary}
                loadingBackgroundColor={theme.background}
                userInterfaceStyle="dark"
                moveOnMarkerPress
                cacheEnabled={false}
            >
                {markers.map((marker) => (
                    <UserMarker
                        key={marker.userId}
                        userLocation={{
                            id: marker.userId,
                            userId: marker.userId,
                            geohash: "",
                            latitude: marker.latitude,
                            longitude: marker.longitude,
                            user: {
                                id: marker.userId,
                                displayName:
                                    marker.displayName,
                                profilePictureUrl:
                                    marker.profilePictureUrl,
                            } as User,
                        }}
                        label={
                            marker.userId === uid
                                ? "You"
                                : marker.displayName
                        }
                        size={56}
                        borderWidth={2}
                        onItemSelected={() => { }}
                    />
                ))}
            </MapView>

            {/* Top status card */}
            <View
                pointerEvents="box-none"
                className="absolute left-0 right-0 top-0 mt-10 px-4"
            >
                <View className="rounded-2xl bg-white/95 px-4 py-3 shadow-lg">
                    <HStack
                        className="items-center"
                        gap="md"
                    >
                        <View className="h-11 w-11 items-center justify-center rounded-full bg-green-100">
                            <MaterialCommunityIcons
                                name="map-marker-radius"
                                size={22}
                                color="#16a34a"
                            />
                        </View>

                        <VStack
                            className="flex-1"
                            gap="xs"
                        >
                            <Text className="font-semibold">
                                Sharing Live Location
                            </Text>

                            <Text className="text-xs text-neutral-500">
                                {markers.length > 1
                                    ? `${markers.length} people on the map`
                                    : "Waiting for the other person..."}
                            </Text>
                        </VStack>

                        <View className="flex-row items-center justify-center rounded-full bg-green-100 px-3 py-1">
                            <Text className="text-xs font-semibold text-green-700">
                                LIVE
                            </Text>
                        </View>
                    </HStack>
                </View>
            </View>

            {/* Initial location loader */}
            <InitialLocationLoader
                visible={loading}
            />
        </View>
    );
}