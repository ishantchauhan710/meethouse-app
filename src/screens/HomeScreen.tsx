import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Linking,
    Pressable,
    View,
} from "react-native";

import MeetCard from "../components/home/MeetCard";
import LocationPermissionSheet from "../components/sheets/LocationPermissionSheet";
import Map from "../components/ui/Map";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { useMapRegion } from "../hooks/useMapRegion";
import { useUserLocation } from "../hooks/useUserLocation";
import { getRelativeMapTime } from "../lib/date";
import { showError, showSuccess } from "../lib/toast";
import { useTheme } from "../providers/ThemeProvider";
import { chatRequestRepository } from "../repository";
import { User, UserLocation } from "../types/db";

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

    const { region, setRegion } =
        useMapRegion(location);

    const [selectedUserLocation, setSelectedUserLocation] =
        useState<UserLocation | null>(null);

    const [refreshing, setRefreshing] =
        useState(false);

    // Only for the first initialization of this screen.
    const [initialLocationLoading, setInitialLocationLoading] =
        useState(true);

    useEffect(() => {
        // Permission denied → stop initial loader.
        if (permissionGranted === false) {
            setInitialLocationLoading(false);
            return;
        }

        // Initial location process finished.
        if (!loading && !loadingLocation) {
            setInitialLocationLoading(false);
        }
    }, [
        permissionGranted,
        loading,
        loadingLocation,
    ]);

    async function sendChatRequest(
        user: User,
        message: string
    ) {
        try {
            await chatRequestRepository.createChatRequest(
                user.id,
                message
            );

            showSuccess("Chat request sent");
        } catch (error) {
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

    async function handleRefresh() {
        if (refreshing) return;

        try {
            setRefreshing(true);

            await requestPermission();
        } catch (error) {
            console.error(
                "Failed to refresh nearby users:",
                error
            );

            showError(
                "Couldn't refresh nearby users"
            );
        } finally {
            setRefreshing(false);
        }
    }

    const theme = useTheme();

    return (
        <View className="flex-1">
            <Map
                region={region}
                currentUserLocation={
                    currentUserLocation
                }
                nearbyUsers={nearbyUsers}
                onRegionChangeComplete={setRegion}
                onItemSelected={
                    setSelectedUserLocation
                }
            />

            {/* Initial location loader ONLY */}
            {initialLocationLoading &&
                permissionGranted !== false && (
                    <View
                        pointerEvents="auto"
                        className="absolute inset-0 z-50 items-center justify-center"
                        style={{
                            backgroundColor:
                                "rgba(0,0,0,0.25)",
                        }}
                    >
                        <View className="items-center rounded-2xl bg-white px-6 py-5">
                            <ActivityIndicator
                                size="large"
                                color={
                                    theme.primary
                                }
                            />

                            <Text className="mt-3 text-sm font-medium text-neutral-700">
                                Finding your location...
                            </Text>
                        </View>
                    </View>
                )}

            {/* Nearby users */}
            {permissionGranted && (
                <View
                    pointerEvents="box-none"
                    className="absolute left-0 right-0 top-0 z-10 mt-4 px-4 pt-10"
                >
                    <View className="rounded-xl border border-border bg-white/90 px-4 py-3.5 shadow-lg">
                        <HStack
                            className="items-center"
                            gap="md"
                        >
                            <View className="h-11 w-11 items-center justify-center rounded-full bg-red-500/5">
                                <MaterialCommunityIcons
                                    name="account-multiple-outline"
                                    size={21}
                                    color="#FF3B7F"
                                />
                            </View>

                            <VStack
                                className="flex-1"
                                gap="xs"
                            >
                                <Text className="text-base font-semibold text-neutral-900">
                                    People nearby
                                </Text>

                                <View className="flex-row items-center">
                                    <Text className="text-sm font-medium text-neutral-600">
                                        {
                                            nearbyUsers.length
                                        }{" "}
                                        {nearbyUsers.length ===
                                        1
                                            ? "person"
                                            : "people"}
                                    </Text>

                                    <View className="mx-2 h-1 w-1 rounded-full bg-neutral-300" />

                                    <Text className="text-xs text-neutral-400">
                                        {getRelativeMapTime(
                                            lastFetched
                                        )}
                                    </Text>
                                </View>
                            </VStack>

                            <Pressable
                                onPress={
                                    handleRefresh
                                }
                                disabled={
                                    refreshing
                                }
                                className="h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50 active:bg-neutral-100"
                                style={{
                                    opacity:
                                        refreshing
                                            ? 0.55
                                            : 1,
                                }}
                            >
                                <MaterialCommunityIcons
                                    name={
                                        refreshing
                                            ? "loading"
                                            : "refresh"
                                    }
                                    size={19}
                                    color="#3F3F46"
                                />
                            </Pressable>
                        </HStack>
                    </View>
                </View>
            )}

            <LocationPermissionSheet
                alwaysOpen={
                    !loading &&
                    permissionGranted === false
                }
                onAllow={
                    handleLocationPermission
                }
            />

            {selectedUserLocation && (
                <View className="absolute bottom-0 left-0 right-0 z-10">
                    <MeetCard
                        onChatRequest={
                            sendChatRequest
                        }
                        user={
                            selectedUserLocation
                        }
                        onClose={() =>
                            setSelectedUserLocation(
                                null
                            )
                        }
                        distance="33m"
                    />
                </View>
            )}
        </View>
    );
}