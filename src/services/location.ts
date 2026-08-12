import * as Linking from "expo-linking";
import * as Location from "expo-location";
import { geohashForLocation } from "geofire-common";

export type LocationData = {
  latitude: number;
  longitude: number;
  geohash?: string;
};

export type LocationStatus =
  | { success: true }
  | { success: false; reason: "no_gps" | "settings" };

export async function checkLocationPermissions(): Promise<LocationStatus> {
  let permission =
    await Location.getForegroundPermissionsAsync();

  if (!permission.granted && permission.canAskAgain) {
    permission =
      await Location.requestForegroundPermissionsAsync();
  }

  if (!permission.granted) {
    await Linking.openSettings();

    return {
      success: false,
      reason: "settings",
    };
  }

  if (!(await Location.hasServicesEnabledAsync())) {
    return {
      success: false,
      reason: "no_gps",
    };
  }

  return { success: true };
}

export async function getCurrentLocation(): Promise<LocationData> {
  const location =
    await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

  const { latitude, longitude } = location.coords;

  return {
    latitude,
    longitude,
    geohash: geohashForLocation([
      latitude,
      longitude,
    ]),
  };
}