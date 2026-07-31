import * as Location from "expo-location";
import { UserLocation } from "../types/location";

export async function getCurrentLocation(): Promise<UserLocation | null> {
  let { status } = await Location.getForegroundPermissionsAsync();

  if (status !== "granted") {
    const result = await Location.requestForegroundPermissionsAsync();
    status = result.status;
  }

  if (status !== "granted") {
    return null;
  }

  const servicesEnabled = await Location.hasServicesEnabledAsync();

  if (!servicesEnabled) {
    return null;
  }

  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Highest,
  });

  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
  };
}