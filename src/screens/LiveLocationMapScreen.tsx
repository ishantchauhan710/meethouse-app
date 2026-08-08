import { useEffect, useMemo, useState } from "react";
import MapView from "react-native-maps";

import AppScreen from "@/src/components/ui/AppScreenOld";
import { UserMarker } from "@/src/components/ui/Map";

import { useMapRegion } from "@/src/hooks/useMapRegion";

import {
    stopLocationWatcher,
    watchLocationByTime,
} from "@/src/services/location";

import {
    LiveLocation,
    removeLiveLocation,
    subscribeToLiveLocations,
    updateLiveLocation,
} from "@/src/services/realtimedb/location";

import { useAuthStore } from "@/src/store/auth";
import { useUserStore } from "@/src/store/user";

import { User } from "@/src/types/db";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { View } from "react-native";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";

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

    const myLocation = locations[uid] ?? null;

    const { region, setRegion } =
        useMapRegion(myLocation);

    useEffect(() => {
        if (!user) return;

        const unsubscribe =
            subscribeToLiveLocations(
                chatId,
                setLocations
            );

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

        return () => {
            stopLocationWatcher();
            removeLiveLocation(chatId, uid);
            unsubscribe();
        };
    }, [chatId, uid, user]);

    const markers = useMemo(
        () => Object.values(locations),
        [locations]
    );

    return (
        <AppScreen
            noPadding
            scrollable={false}
        >
            <View className="flex-1">
                <MapView
                    style={{ flex: 1 }}
                    region={region}
                    onRegionChangeComplete={setRegion}
                    showsUserLocation={false}
                    showsCompass={false}
                    showsScale={false}
                    showsTraffic={false}
                    toolbarEnabled={false}
                    userInterfaceStyle="light"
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
                                    displayName: marker.displayName,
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

                <View
                    pointerEvents="box-none"
                    className="absolute left-0 right-0 top-0 px-4 mt-4"
                >
                    <View className="rounded-2xl bg-white/95 px-4 py-3 shadow-lg">
                        <HStack className="items-center" gap="md">
                            <View className="h-11 w-11 items-center justify-center rounded-full bg-green-100">
                                <MaterialCommunityIcons
                                    name="map-marker-radius"
                                    size={22}
                                    color="#16a34a"
                                />
                            </View>

                            <VStack className="flex-1" gap="xs">
                                <Text className="font-semibold">
                                    Sharing Live Location
                                </Text>

                                <Text className="text-xs text-neutral-500">
                                    {markers.length > 1
                                        ? `${markers.length} people on the map`
                                        : "Waiting for the other person..."}
                                </Text>
                            </VStack>

                            <View className="rounded-full flex items-center justify-center bg-green-100 px-3 py-1">
                                <Text className="text-xs font-semibold text-green-700">
                                    LIVE
                                </Text>
                            </View>
                        </HStack>
                    </View>
                </View>
            </View>
        </AppScreen>
    );
}