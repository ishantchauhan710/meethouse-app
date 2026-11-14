import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useRef, useState } from "react";
import { Linking, View } from "react-native";

import ChatCard from "../components/home/ChatCard";
import InitialLocationLoader from "../components/home/InitialLocationLoader";
import NearbyUsersHeader from "../components/home/NearbyUsersHeader";
import LocationPermissionSheet from "../components/sheets/LocationPermissionSheet";
import Map from "../components/ui/Map";
import { chatRequestRepository, userLocationRepository } from "../repository";
import { locationService } from "../services";
import { Analytics } from "../services/analytics";
import {
  LocationStatus,
} from "../services/location";
import { getLocationRefreshInterval } from "../services/remoteConfig";
import { useAuthStore } from "../store/auth";
import { useUserStore } from "../store/user";
import { LocationData } from "../types/app";
import { User, UserLocation } from "../types/db";
import { formatDistance, getMapRegion, spiderfyNearbyUsers } from "../util/location";
import { showError, showSuccess } from "../util/toast";


export default function HomeScreen() {

  const LOCATION_REFRESH_INTERVAL = getLocationRefreshInterval();

  // User UID
  const { authUser } = useAuthStore(
    (state) => state
  );

  // User Profile
  const { user } = useUserStore((state) => state);

  // User location coords
  const [location, setLocation] =
    useState<LocationData | null>(null);

  // Permission status
  const [locationStatus, setLocationStatus] =
    useState<LocationStatus | null>(null);

  // Location permission checked for handling location permission sheet
  const [locationPermissionChecked, setLocationPermissionChecked] =
    useState(false);

  // User location in firestore but locally created, not fetched from firestore
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);

  // Map's selected user location 
  const [selectedUserLocation, setSelectedUserLocation] = useState<UserLocation | null>(null);

  // Nearby users
  const [nearbyUsers, setNearbyUsers] = useState<UserLocation[]>([]);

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


  const NEARBY_RADIUS_KM = user?.discoveryRadius || 5; // getNearbyRadius();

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
        setLocationPermissionChecked(true);

        if (!status.success) {
          return;
        }

        // Get current location via expo Location
        // const currentLocation = await locationService.getCurrentLocation();

        // If user.customLocation is set, use that, otherwise use current location
        const shouldUseCustomLocation = user?.useCustomLocation
        let currentLocation: LocationData | null = null;
        if (shouldUseCustomLocation) {
          console.log("[Location] Using custom location:", user!.customLocationLatitude, user!.customLocationLongitude),
            currentLocation = {
              latitude: user!.customLocationLatitude!,
              longitude: user!.customLocationLongitude!,
            }
        } else {
          console.log("[Location] Using current location"),
            currentLocation = await locationService.getCurrentLocation();
        }

        // Update user location in Firestore
        await userLocationRepository.updateUserLocation(
          authUser.uid,
          currentLocation
        );

        // Update UI and states
        const now = new Date();

        setLocation(currentLocation);

        // Create new user location locally instead of update + db fetch
        setUserLocation({
          id: now.toISOString(),
          userId: authUser.uid,
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          geohash: currentLocation.geohash ?? "",
          user: user!
        })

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
    [authUser?.uid,
    user?.useCustomLocation,
    user?.customLocationLatitude,
    user?.customLocationLongitude,
    user?.discoveryRadius]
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
          setUserLocation(null);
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

        // Create new user location locally instead of update + db fetch
        setUserLocation({
          id: new Date().toISOString(),
          userId: authUser.uid,
          latitude: savedLocation.latitude,
          longitude: savedLocation.longitude,
          geohash: savedLocation.geohash,
          user: user!
        })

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
        setUserLocation(null);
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
        console.log(`[Location] Still fresh: ${Math.round(age / 1000)}s old`);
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


          // Check if location needs to be refreshed
          if (!updatedAt) {
            // No updatedAt means location was never saved so refresh it
            await refreshLiveLocation();
            setLoading(false);
            return;
          } else {
            // DB loading is finished so existing location can now be displayed while GPS refresh happens.
            setLoading(false);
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

  // Region to plot user on map
  const region = getMapRegion(location);

  // Send chat request
  const sendChatRequest = async (
    user: User,
    message: string
  ): Promise<number> => {
    try {
      // const limit = checkChatRequestLimit(user);

      // if (!limit.allowed) {
      //   showError(
      //     `Daily limit reached. You can send ${limit.maxRequests} chat requests per day. Try again after midnight.`
      //   );
      //   return;
      // }

      const result = await chatRequestRepository.createChatRequest(
        user.id,
        message
      );

      if (result.chatId) {
        showSuccess("Chat request sent");
      }

      chatRequestRepository.setChatStatusCache(
        user.id,
        { status: "request_sent" }
      );

      return 1;

    } catch (error) {
      console.error("Failed to send chat request:", error);

      showError(
        error instanceof Error
          ? error.message
          : "An unknown error occurred"
      );
    }
  };

  // Watch nearby users

  const nearbyListenerLocation =
    useRef<{
      latitude: number;
      longitude: number;
    } | null>(null);

  useEffect(() => {
    if (!userLocation) {
      setNearbyUsers([]);
      return;
    }

    const { latitude, longitude } = userLocation;

    nearbyListenerLocation.current = {
      latitude,
      longitude,
    };

    const unsubscribe =
      userLocationRepository.watchNearbyUsers(
        {
          latitude,
          longitude,
        },
        NEARBY_RADIUS_KM * 1000,
        (users) => {
          setNearbyUsers(
            spiderfyNearbyUsers(users.filter(
              (nearbyUser) =>
                nearbyUser.userId !== userLocation.userId
            ))
          );
        }
      );

    return unsubscribe;
  }, [userLocation]);

  return (
    <View className="flex-1">
      {/* <Button className="absolute bottom-0 z-50" onPress={() => {Crashlytics.recordError(new Error("Hi! Test123"))}} >Hi</Button> */}
      <LocationPermissionSheet
        onAllow={() => {
          Linking.openSettings();
        }}
        alwaysOpen={
          locationPermissionChecked &&
          !updating &&
          !locationStatus?.success
        }
      />

      {/* MAP */}
      <Map
        region={region}
        currentUserLocation={userLocation}
        nearbyUsers={nearbyUsers}
        onItemSelected={async (userLocation) => {
          await Analytics.logEvent("map_user_selected", {
            user_id: userLocation.userId,
          });
          setSelectedUserLocation(userLocation)
        }}
      />

      {/* LOADING LOCATION POPUP ON FIRST LOAD */}
      <InitialLocationLoader
        visible={loading && !location}
      />

      {/* BOTTOM USER PROFILE CARD */}
      {selectedUserLocation && (
        <View className="absolute bottom-0 left-0 right-0 z-10">
          <ChatCard
            user={selectedUserLocation}
            distance={selectedUserLocation.distance ? formatDistance(selectedUserLocation.distance) : "Nearby"}
            onChatRequest={sendChatRequest}
            onClose={() => setSelectedUserLocation(null)}
          />
        </View>
      )}

      {(
        <NearbyUsersHeader
          count={
            nearbyUsers.length
          }
          lastFetched={lastUpdated}
          refreshing={updating}
          onRefresh={handleRefresh}
        />
      )}

      {/* VERIFICATION SHEET */}
      {/* <VerifyContactSheet
        alwaysOpen
        mode="email"
      /> */}

    </View>
  );
}