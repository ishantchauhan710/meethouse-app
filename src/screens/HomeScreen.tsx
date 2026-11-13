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
import { LocationStatus } from "../services/location";
import { MapViewport } from "../services/locationService"; // Adjust path if needed
import { getLocationRefreshInterval } from "../services/remoteConfig";
import { useAuthStore } from "../store/auth";
import { useUserStore } from "../store/user";
import { LocationData } from "../types/app";
import { User, UserLocation } from "../types/db";
import { formatDistance, getDefaultViewport, getMapRegion, spiderfyNearbyUsers } from "../util/location";
import { showError, showSuccess } from "../util/toast";

export default function HomeScreen() {
  const LOCATION_REFRESH_INTERVAL = getLocationRefreshInterval();

  // User UID & Profile
  const { authUser } = useAuthStore((state) => state);
  const { user } = useUserStore((state) => state);

  // User location coords & status
  const [location, setLocation] = useState<LocationData | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus | null>(null);
  const [locationPermissionChecked, setLocationPermissionChecked] = useState(false);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);

  // Map selection & nearby users state
  const [selectedUserLocation, setSelectedUserLocation] = useState<UserLocation | null>(null);
  const [nearbyUsers, setNearbyUsers] = useState<UserLocation[]>([]);
  const [totalUsersNearby, setTotalUsersNearby] = useState(0);
  const [currentZoom, setCurrentZoom] = useState(15);

  // Loading & sync states
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Active Firestore unsubscribe listener ref
  const unsubscribeViewportRef = useRef<(() => void) | null>(null);
  const lastUpdatedRef = useRef<Date | null>(null);
  const updatingRef = useRef(false);

  // Refresh live GPS location
  const refreshLiveLocation = useCallback(async () => {
    if (!authUser?.uid || updatingRef.current) return;

    try {
      updatingRef.current = true;
      setUpdating(true);

      const status = await locationService.checkLocationPermissions();
      setLocationStatus(status);
      setLocationPermissionChecked(true);

      if (!status.success) return;

      const shouldUseCustomLocation = user?.useCustomLocation;
      let currentLocation: LocationData | null = null;

      if (shouldUseCustomLocation) {
        console.log("[Location] Using custom location");
        currentLocation = {
          latitude: user!.customLocationLatitude!,
          longitude: user!.customLocationLongitude!,
        };
      } else {
        console.log("[Location] Using current location");
        currentLocation = await locationService.getCurrentLocation();
      }

      // Ghost mode hides the stored location from discovery.
      const isVisible = !(user?.ghostMode ?? false);

      await userLocationRepository.updateUserLocation(authUser.uid, currentLocation, isVisible);

      const now = new Date();
      setLocation(currentLocation);

      setUserLocation({
        id: now.toISOString(),
        userId: authUser.uid,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        geohash: currentLocation.geohash ?? "",
        user: user!,
      });

      setLastUpdated(now);
      lastUpdatedRef.current = now;
    } catch (error) {
      console.error("Location refresh failed:", error);
    } finally {
      updatingRef.current = false;
      setUpdating(false);
    }
  }, [authUser?.uid, user]);

  // Load saved location once from Firestore
  const loadSavedLocation = useCallback(async (): Promise<Date | null> => {
    if (!authUser?.uid) return null;

    try {
      const savedLocation = await userLocationRepository.getUserLocation(authUser.uid);

      if (!savedLocation) {
        setLocation(null);
        setUserLocation(null);
        setLastUpdated(null);
        lastUpdatedRef.current = null;
        return null;
      }

      setLocation({
        latitude: savedLocation.latitude,
        longitude: savedLocation.longitude,
        geohash: savedLocation.geohash,
      });

      setUserLocation({
        id: new Date().toISOString(),
        userId: authUser.uid,
        latitude: savedLocation.latitude,
        longitude: savedLocation.longitude,
        geohash: savedLocation.geohash,
        user: user!,
      });

      let updatedAt: Date | null = null;
      if (savedLocation.updatedAt) {
        updatedAt = savedLocation.updatedAt?.toDate?.() ?? null;
      }

      setLastUpdated(updatedAt);
      lastUpdatedRef.current = updatedAt;
      return updatedAt;
    } catch (error) {
      console.error("Failed to load saved location:", error);
      setLocation(null);
      setUserLocation(null);
      setLastUpdated(null);
      lastUpdatedRef.current = null;
      return null;
    }
  }, [authUser?.uid, user]);

  // Check if refresh is needed
  const refreshIfNeeded = useCallback(async () => {
    if (updatingRef.current) return;
    const updatedAt = lastUpdatedRef.current;

    if (!updatedAt) {
      await refreshLiveLocation();
      return;
    }

    const age = Date.now() - updatedAt.getTime();
    if (age >= LOCATION_REFRESH_INTERVAL) {
      await refreshLiveLocation();
    }
  }, [refreshLiveLocation, LOCATION_REFRESH_INTERVAL]);

  // Handle Home Screen Focus Lifecycle
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      const start = async () => {
        if (!authUser?.uid) {
          setLoading(false);
          return;
        }

        try {
          setLoading(true);
          const updatedAt = await loadSavedLocation();

          if (cancelled) return;

          if (!updatedAt) {
            await refreshLiveLocation();
          }
          setLoading(false);
        } catch (error) {
          console.error("Location initialization failed:", error);
          setLoading(false);
        }
      };

      start();

      const interval = setInterval(() => {
        if (!cancelled) {
          refreshIfNeeded();
        }
      }, LOCATION_REFRESH_INTERVAL);

      return () => {
        cancelled = true;
        clearInterval(interval);
      };
    }, [authUser?.uid, loadSavedLocation, refreshLiveLocation, refreshIfNeeded, LOCATION_REFRESH_INTERVAL])
  );

  const handleRefresh = useCallback(async () => {
    await refreshLiveLocation();
  }, [refreshLiveLocation]);

  const region = getMapRegion(location);

  // Send chat request
  const sendChatRequest = async (targetUser: User, message: string): number => {
    try {
      const result = await chatRequestRepository.createChatRequest(targetUser.id, message);
      if (result.chatId) {
        showSuccess("Chat request sent");
        chatRequestRepository.setChatStatusCache(targetUser.id, { status: "request_sent" });
        return 1;
      } else {
        return 0;
      }
    } catch (error) {
      console.error("Failed to send chat request:", error);
      showError(error instanceof Error ? error.message : "An unknown error occurred");
      return 0;
    }
  };

  // Helper to start watching a specific viewport frame
  const subscribeToViewport = useCallback(
    (viewport: MapViewport) => {
      // 1. Unsubscribe from the previous viewport query
      if (unsubscribeViewportRef.current) {
        unsubscribeViewportRef.current();
        unsubscribeViewportRef.current = null;
      }

      const NEARBY_RADIUS_IN_METERS =
        (Number.parseInt(String(user?.discoveryRadius) ?? "5", 10) || 5) * 1000;

      // 2. Subscribe to the new viewport query
      const unsubscribe = userLocationRepository.watchViewportUsers(
        viewport,
        (users, totalCount) => {
          const filtered = users.filter(
            (u) => u.userId !== userLocation?.userId
          );

          setNearbyUsers(spiderfyNearbyUsers(filtered));
          setTotalUsersNearby(totalCount);
        },
        NEARBY_RADIUS_IN_METERS
      );

      unsubscribeViewportRef.current = unsubscribe;
    },
    [userLocation?.userId, user?.discoveryRadius]
  );

  // Initial setup when user location first becomes available
  useEffect(() => {
    if (!userLocation) {
      setNearbyUsers([]);
      setTotalUsersNearby(0);
      if (unsubscribeViewportRef.current) {
        unsubscribeViewportRef.current();
        unsubscribeViewportRef.current = null;
      }
      return;
    }

    // Default initial subscription centered on user
    const defaultViewport = getDefaultViewport(userLocation.latitude, userLocation.longitude);
    subscribeToViewport(defaultViewport);

    return () => {
      if (unsubscribeViewportRef.current) {
        unsubscribeViewportRef.current();
        unsubscribeViewportRef.current = null;
      }
    };
  }, [userLocation, subscribeToViewport]);

  // Handle region/viewport changes from Map component panning & zooming
  const handleRegionChangeComplete = useCallback(
    (data: any) => {
      let latitude: number, longitude: number, latitudeDelta: number, longitudeDelta: number;

      // Handle both custom ViewportData and raw react-native-maps Region objects
      if (data && data.southWest && data.northEast) {
        // If Map component already formatted it as ViewportData
        setCurrentZoom(data.zoom ?? 15);
        subscribeToViewport({
          southWest: data.southWest,
          northEast: data.northEast,
          zoom: data.zoom ?? 15,
        });
        return;
      } else if (data && typeof data.latitude === 'number' && typeof data.longitude === 'number') {
        latitude = data.latitude;
        longitude = data.longitude;
        latitudeDelta = data.latitudeDelta ?? 0.05;
        longitudeDelta = data.longitudeDelta ?? 0.05;
      } else {
        // Fallback to userLocation if available, or skip
        if (!userLocation) return;
        latitude = userLocation.latitude;
        longitude = userLocation.longitude;
        latitudeDelta = 0.05;
        longitudeDelta = 0.05;
      }

      const southWest: [number, number] = [
        latitude - latitudeDelta / 2,
        longitude - longitudeDelta / 2,
      ];
      const northEast: [number, number] = [
        latitude + latitudeDelta / 2,
        longitude + longitudeDelta / 2,
      ];
      const estimatedZoom = Math.round(Math.log2(360 / (longitudeDelta || 0.05)) + 1);

      setCurrentZoom(estimatedZoom);
      subscribeToViewport({
        southWest,
        northEast,
        zoom: estimatedZoom,
      });
    },
    [subscribeToViewport, userLocation]
  );

  return (
    <View className="flex-1">
      <LocationPermissionSheet
        onAllow={() => Linking.openSettings()}
        alwaysOpen={locationPermissionChecked && !updating && !locationStatus?.success}
      />

      {/* MAP */}
      <Map
        region={region}
        currentUserLocation={userLocation}
        nearbyUsers={nearbyUsers}
        onItemSelected={async (selectedLocation) => {
          await Analytics.logEvent("map_user_selected", {
            user_id: selectedLocation.userId,
          });
          setSelectedUserLocation(selectedLocation);
        }}
        onRegionChangeComplete={handleRegionChangeComplete}
      />

      {/* FLOATING PILL FOR DENSE ZOOM-OUT VIEWS */}
      {/* {totalUsersNearby > nearbyUsers.length && currentZoom <= 14 && (
        <View className="absolute top-16 self-center rounded-full border border-neutral-700 bg-neutral-900/90 px-4 py-2 shadow-lg">
          <Text className="text-xs font-medium text-white">
            👥 {totalUsersNearby} users in area — Zoom in to see all
          </Text>
        </View>
      )} */}

      {/* INITIAL LOADING POPUP */}
      <InitialLocationLoader visible={loading && !location} />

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
          count={totalUsersNearby || nearbyUsers.length}
          lastFetched={lastUpdated}
          refreshing={updating}
          onRefresh={handleRefresh}
        />
      )}
    </View>
  );
}