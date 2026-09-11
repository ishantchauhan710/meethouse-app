import { getApp } from "@react-native-firebase/app";
import {
    fetchAndActivate,
    getRemoteConfig,
    getValue,
} from "@react-native-firebase/remote-config";

const remoteConfig = getRemoteConfig(getApp());

export async function initializeRemoteConfig() {
    remoteConfig.settings = {
        fetchTimeoutMillis: 60 * 1000,
        minimumFetchIntervalMillis: __DEV__
            ? 0
            : 60 * 60 * 1000,
    };

    try {
        await fetchAndActivate(remoteConfig);
    } catch (error) {
        console.warn("[RemoteConfig]", error);
    }
}

export function getLocationRefreshInterval() {
    const value = Number(
        getValue(
            remoteConfig,
            "location_refresh_interval"
        ).asString()
    ) || 5

    return 10000 //value * 1000
}

export function getNearbyRadius() {
    const value =
        Number(
            getValue(
                remoteConfig,
                "nearby_radius"
            ).asString()
        ) || 5;

    return value;
}