import { showError, showSuccess } from "@/src/lib/toast";
import { chatRequestRepository } from "@/src/repository";
import { User } from "@/src/types/db";
import * as Location from "expo-location";
import { useEffect, useState } from "react";
import {
    Linking,
} from "react-native";

type Props = {
    loading: boolean;
    loadingLocation: boolean;
    permissionGranted: boolean | null;
    requestPermission: () => Promise<void>;
};

export function useHomeLocation({
    loading,
    loadingLocation,
    permissionGranted,
    requestPermission,
}: Props) {
    const [initialLocationLoading, setInitialLocationLoading] =
        useState(true);

    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        if (permissionGranted === false) {
            setInitialLocationLoading(false);
            return;
        }

        if (!loading && !loadingLocation) {
            setInitialLocationLoading(false);
        }
    }, [
        permissionGranted,
        loading,
        loadingLocation,
    ]);

    const sendChatRequest = async (
        user: User,
        message: string
    ) => {
        try {
            await chatRequestRepository.createChatRequest(
                user.id,
                message
            );

            showSuccess("Chat request sent");
        } catch (error) {
            console.error(
                "Failed to send chat request:",
                error
            );

            showError("An unknown error occurred");
        }
    };

    const handleLocationPermission = async () => {
        try {
            const { status } =
                await Location.getForegroundPermissionsAsync();

            if (status === "denied") {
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
    };

    const handleRefresh = async () => {
        if (refreshing) {
            return;
        }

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
    };

    return {
        initialLocationLoading,
        refreshing,
        handleRefresh,
        handleLocationPermission,
        sendChatRequest,
    };
}