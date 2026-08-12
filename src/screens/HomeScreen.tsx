import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useRef, useState } from "react";
import { Pressable, View } from "react-native";

import Text from "../components/ui/Text";
import { userLocationRepository } from "../repository";
import { locationService } from "../services";
import {
  LocationData,
  LocationStatus,
} from "../services/location";
import { useAuthStore } from "../store/auth";

const LOCATION_REFRESH_INTERVAL = 6 * 1000;

export default function HomeScreen() {

  // User UID
  const { authUser } = useAuthStore(
    (state) => state
  );

  // User location coords
  const [location, setLocation] =
    useState<LocationData | null>(null);

  // Permission status
  const [locationStatus, setLocationStatus] =
    useState<LocationStatus | null>(null);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Last location update time
  const [lastUpdated, setLastUpdated] =
    useState<Date | null>(null);

  // Last location update time ref to avoid re-renders
  const lastUpdatedRef = useRef<Date | null>(null);

  // Prevent two GPS requests simultaneously
  const updatingRef = useRef(false);

  // Refresh location
  const refreshLiveLocation = useCallback(
    async () => {

      // No user logged in
      if (!authUser?.uid) {
        return;
      }

      // Prevent two requests simultaneously
      if (updatingRef.current) {
        return;
      }

      try {
        updatingRef.current = true;
        setUpdating(true);

        // Check location permissions
        const status =
          await locationService.checkLocationPermissions();

        setLocationStatus(status);

        if (!status.success) {
          return;
        }

        // Get current location via expo Location
        const currentLocation =
          await locationService.getCurrentLocation();

        // Update user location in Firestore
        await userLocationRepository.updateUserLocation(
          authUser.uid,
          currentLocation
        );

        // Update UI and states
        const now = new Date();

        setLocation(currentLocation);
        setLastUpdated(now);
        lastUpdatedRef.current = now;
      } catch (error) {
        console.error(
          "Location refresh failed:",
          error
        );
      } finally {
        updatingRef.current = false;
        setUpdating(false);
      }
    },
    [authUser?.uid]
  );

  // Load last saved location from Firestore, only called once
  const loadSavedLocation = useCallback(
    async (): Promise<Date | null> => {
      if (!authUser?.uid) {
        return null;
      }

      try {
        const savedLocation =
          await userLocationRepository.getUserLocation(
            authUser.uid
          );

        if (!savedLocation) {
          setLocation(null);
          setLastUpdated(null);
          lastUpdatedRef.current = null;
          return null;
        }

        // Show saved location in UI immediately
        setLocation({
          latitude: savedLocation.latitude,
          longitude: savedLocation.longitude,
          geohash: savedLocation.geohash,
        });

        // Update timestamp
        let updatedAt: Date | null = null;

        if (savedLocation.updatedAt) {
          updatedAt =
            savedLocation.updatedAt?.toDate?.() ?? null;
        }

        setLastUpdated(updatedAt);
        lastUpdatedRef.current = updatedAt;
        return updatedAt;
      } catch (error) {
        console.error(
          "Failed to load saved location:",
          error
        );
        setLocation(null);
        setLastUpdated(null);
        lastUpdatedRef.current = null;
        return null;
      }
    },
    [authUser?.uid]
  );

  // Check if location needs to be refreshed
  const refreshIfNeeded = useCallback(
    async () => {
      if (updatingRef.current) {
        return;
      }

      const updatedAt =
        lastUpdatedRef.current;

      // No updatedAt means location was never saved so refresh it
      if (!updatedAt) {
        await refreshLiveLocation();
        return;
      }

      const age = Date.now() - updatedAt.getTime();

      // Location is fresh so no need to refresh
      if (age < LOCATION_REFRESH_INTERVAL) {
        console.log(`[Location] Still fresh: ${Math.round(age / 1000 )}s old`);
        return;
      }

      // Location is expired
      console.log(
        "[Location] Location expired. Refreshing..."
      );

      await refreshLiveLocation();
    },
    [refreshLiveLocation]
  );

  /*
   * --------------------------------
   * HOME FOCUS
   * --------------------------------
   *
   * Every time Home opens:
   *
   * 1. Read last location from Firestore
   * 2. Show it immediately
   * 3. Refresh GPS only if > interval seconds old
   * 4. Start interval-second timer
   */
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      // Start location refresh
      const start = async () => {
        if (!authUser?.uid) {
          setLoading(false);
          return;
        }

        try {
          setLoading(true);
          // Get last saved location from firestore
          const updatedAt = await loadSavedLocation();

          if (cancelled) {
            return;
          }

          // DB loading is finished so existing location can now be displayed while GPS refresh happens.
          setLoading(false);

          // Check if location needs to be refreshed
          if (!updatedAt) {
            // No updatedAt means location was never saved so refresh it
            await refreshLiveLocation();
            return;
          }

          const age = Date.now() - updatedAt.getTime();

          // Location is fresh so no need to refresh
          if (
            age < LOCATION_REFRESH_INTERVAL
          ) {
            console.log(
              `[Location] No refresh needed. ${Math.round(age / 1000)
              }s old`
            );

            return;
          }

          // Location is expired
          await refreshLiveLocation();
        } catch (error) {
          console.error(
            "Location initialization failed:",
            error
          );

          setLoading(false);
        }
      };

      start();

      // Refresh location regularly
      const interval = setInterval(() => {
        if (!cancelled) {
          refreshIfNeeded();
        }
      }, LOCATION_REFRESH_INTERVAL);

      // Cancel location refresh when component unmounts
      return () => {
        cancelled = true;
        clearInterval(interval);
      };
    }, [
      authUser?.uid,
      loadSavedLocation,
      refreshLiveLocation,
      refreshIfNeeded,
    ])
  );

  // Refresh location manually
  const handleRefresh = useCallback(
    async () => {
      await refreshLiveLocation();
    },
    [refreshLiveLocation]
  );

  return (
    <View className="mt-20 flex-1 p-5">
      {/*
       * --------------------------------
       * INITIAL DB LOADING
       * --------------------------------
       */}
      {loading ? (
        <Text>Loading last location...</Text>
      ) : location ? (
        <>
          <Text>
            Latitude: {location.latitude}
          </Text>

          <Text>
            Longitude: {location.longitude}
          </Text>

          <Text>
            Geohash: {location.geohash}
          </Text>

          {lastUpdated && (
            <Text className="mt-2">
              Last updated:{" "}
              {lastUpdated.toLocaleTimeString()}
            </Text>
          )}

          {updating && (
            <Text className="mt-2">
              Updating location...
            </Text>
          )}

          <Pressable
            onPress={handleRefresh}
            disabled={updating}
            className="mt-5 rounded-xl bg-black px-5 py-3"
          >
            <Text className="text-center text-white">
              {updating
                ? "Updating..."
                : "Refresh Location"}
            </Text>
          </Pressable>
        </>
      ) : (
        /*
         * --------------------------------
         * NO SAVED LOCATION
         * --------------------------------
         */
        <View>
          <Text>No last location</Text>

          {updating ? (
            <Text className="mt-2">
              Updating location...
            </Text>
          ) : locationStatus?.reason ===
            "no_gps" ? (
            <Text className="mt-2">
              Please enable GPS
            </Text>
          ) : locationStatus?.reason ===
            "settings" ? (
            <Text className="mt-2">
              Please enable location permission
            </Text>
          ) : (
            <Text className="mt-2">
              Unable to determine your location.
            </Text>
          )}

          <Pressable
            onPress={handleRefresh}
            disabled={updating}
            className="mt-5 rounded-xl bg-black px-5 py-3"
          >
            <Text className="text-center text-white">
              {updating
                ? "Updating..."
                : "Try Again"}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}