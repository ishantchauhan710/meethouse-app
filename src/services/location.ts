import * as Location from "expo-location";

import { LocationData } from "../types/app";

async function ensureLocationAccess(): Promise<boolean> {
  let { status } = await Location.getForegroundPermissionsAsync();

  if (status !== "granted") {
    const result = await Location.requestForegroundPermissionsAsync();
    status = result.status;
  }

  if (status !== "granted") {
    return false;
  }

  return await Location.hasServicesEnabledAsync();
}

function toLocationData(
  location: Location.LocationObject
): LocationData {
  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
  };
}

export async function getCurrentLocation(): Promise<LocationData | null> {
  if (!(await ensureLocationAccess())) {
    return null;
  }

  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  return toLocationData(location);
}

export type LocationWatcher = {
  remove: () => void;
};

// -------------------------
// Global watcher
// -------------------------

let activeWatcher: LocationWatcher | null = null;

export function stopLocationWatcher() {
  console.log("[Location] Stopping location watcher");
  if (!activeWatcher) {
    return;
  }

  activeWatcher.remove();
  activeWatcher = null;
}

// -------------------------
// Distance watcher
// -------------------------

export async function watchLocationByDistance(
  distance: number,
  callback: (location: LocationData) => void
): Promise<LocationWatcher | null> {
  stopLocationWatcher();

  if (!(await ensureLocationAccess())) {
    return null;
  }

  const watcher = await Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.Balanced,
      distanceInterval: distance,
    },
    (location) => callback(toLocationData(location))
  );

  activeWatcher = watcher;

  return watcher;
}

// -------------------------
// Time watcher
// -------------------------

export async function watchLocationByTime(
  seconds: number,
  callback: (location: LocationData) => void
): Promise<LocationWatcher | null> {
  stopLocationWatcher();
  console.log("[Location] Starting location watcher");

  if (!(await ensureLocationAccess())) {
    return null;
  }

  const update = async () => {
    try {
      const location =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

      callback(toLocationData(location));
    } catch (error) {
      console.error(
        "[Location] Failed to get location:",
        error
      );
    }
  };

  await update();

  const interval = setInterval(update, seconds * 1000);

  const watcher: LocationWatcher = {
    remove() {
      clearInterval(interval);
    },
  };

  activeWatcher = watcher;

  return watcher;
}