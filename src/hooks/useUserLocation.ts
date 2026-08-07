import { geohashForLocation } from "geofire-common";
import { useEffect, useState } from "react";

import { userLocationRepository } from "../repository";
import { useUserStore } from "../store/user";
import { LocationData } from "../types/app";
import { UserLocation } from "../types/db";
import { useCurrentLocation } from "./useCurrentLocation";

const INTERVAL = 5;

export function useUserLocation() {
  const {
    location,
    loading,
    permissionGranted,
    refreshLocation,
    watchByTime,
    stopWatching,
    requestPermission
  } = useCurrentLocation();

  const { user } = useUserStore();

  const [currentUserLocation, setCurrentUserLocation] =
    useState<UserLocation | null>(null);

  const [nearbyUsers, setNearbyUsers] = useState<UserLocation[]>([]);

  async function updateLocation(
    uid: string,
    location: LocationData
  ) {
    const currentUser = useUserStore.getState().user;

    if (!currentUser || currentUser.id !== uid) {
      return;
    }

    await userLocationRepository.updateUserLocation(
      uid,
      location
    );

    setCurrentUserLocation({
      id: uid,
      userId: uid,
      latitude: location.latitude,
      longitude: location.longitude,
      geohash: geohashForLocation([
        location.latitude,
        location.longitude,
      ]),
      user: currentUser,
    });
  }

  // Initial upload
  useEffect(() => {
    if (!user || !location) {
      return;
    }

    void updateLocation(user.id, location);
  }, [user, location]);

  // Background updates
  useEffect(() => {
    if (!user || !permissionGranted) {
      stopWatching();
      return;
    }

    let cancelled = false;

    void watchByTime(
      INTERVAL,
      async (location) => {
        if (cancelled) {
          return;
        }

        await updateLocation(user.id, location);
      }
    );

    return () => {
      cancelled = true;
      stopWatching();
    };
  }, [user, permissionGranted]);

  // Nearby users
  useEffect(() => {
    if (!currentUserLocation) {
      return;
    }

    return userLocationRepository.watchNearbyUsers(
      {
        latitude: currentUserLocation.latitude,
        longitude: currentUserLocation.longitude,
      },
      500,
      (users) => {
        setNearbyUsers(
          users.filter(
            (u) =>
              u.userId !==
              currentUserLocation.userId
          )
        );
      }
    );
  }, [currentUserLocation]);

  return {
    location,
    loading,
    permissionGranted,
    refreshLocation,
    currentUserLocation,
    nearbyUsers,
    requestPermission
  };
}