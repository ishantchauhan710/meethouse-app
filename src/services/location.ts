import * as Location from "expo-location";

import { LocationData } from "../types/app";

export type LocationStatus = {
  status: Location.PermissionStatus;
  permissionGranted: boolean;
  servicesEnabled: boolean;
};


export async function getLocationStatus(): Promise<LocationStatus> {
  const { status } =
    await Location.getForegroundPermissionsAsync();

  const permissionGranted =
    status === "granted";

  const servicesEnabled =
    permissionGranted &&
    (await Location.hasServicesEnabledAsync());

  return {
    status,
    permissionGranted,
    servicesEnabled,
  };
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
  const status =
    await getLocationStatus();

  if (
    !status.permissionGranted ||
    !status.servicesEnabled
  ) {
    return null;
  }

  try {
    const location =
      await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

    return toLocationData(location);
  } catch (error) {
    console.error(
      "[Location] Failed to get current location:",
      error
    );

    return null;
  }
}

export type LocationWatcher = {
  remove: () => void;
};

let activeWatcher: LocationWatcher | null =
  null;

export function stopLocationWatcher() {
  console.log(
    "[Location] Stopping location watcher"
  );

  if (!activeWatcher) {
    return;
  }

  activeWatcher.remove();
  activeWatcher = null;
}

export async function watchLocationByDistance(
  distance: number,
  callback: (location: LocationData) => void
): Promise<LocationWatcher | null> {
  stopLocationWatcher();

  const status =
    await getLocationStatus();

  if (
    !status.permissionGranted ||
    !status.servicesEnabled
  ) {
    return null;
  }

  const watcher =
    await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Balanced,
        distanceInterval: distance,
      },
      (location) =>
        callback(toLocationData(location))
    );

  activeWatcher = watcher;

  return watcher;
}

export async function watchLocationByTime(
  seconds: number,
  callback: (location: LocationData) => void
): Promise<LocationWatcher | null> {
  stopLocationWatcher();

  console.log(
    "[Location] Starting location watcher"
  );

  const status =
    await getLocationStatus();

  if (
    !status.permissionGranted ||
    !status.servicesEnabled
  ) {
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

  const interval = setInterval(
    update,
    seconds * 1000
  );

  const watcher: LocationWatcher = {
    remove() {
      clearInterval(interval);
    },
  };

  activeWatcher = watcher;

  return watcher;
}

export async function requestLocationPermission(): Promise<LocationStatus> {
  const { status } =
    await Location.requestForegroundPermissionsAsync();

  const permissionGranted =
    status === "granted";

  const servicesEnabled =
    permissionGranted &&
    (await Location.hasServicesEnabledAsync());

  return {
    status,
    permissionGranted,
    servicesEnabled,
  };
}