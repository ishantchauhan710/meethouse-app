import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

// Resubscribe threshold, kept as a pure helper so the region-change
// handler only parses input and subscribes: tearing down and rebuilding
// every Firestore listener for a small pan is wasteful, and the listeners
// already cover the discovery circle around the user, so small moves
// change nothing about who is nearby. Only a center move of a meaningful
// fraction of the visible span, or a zoom change, warrants resubscribing.
function viewportBarelyMoved(
  lastViewport: MapViewport,
  nextViewport: MapViewport
): boolean {
  const centerLat = (nextViewport.southWest[0] + nextViewport.northEast[0]) / 2;
  const centerLng = (nextViewport.southWest[1] + nextViewport.northEast[1]) / 2;
  const lastCenterLat = (lastViewport.southWest[0] + lastViewport.northEast[0]) / 2;
  const lastCenterLng = (lastViewport.southWest[1] + lastViewport.northEast[1]) / 2;
  const spanLat = nextViewport.northEast[0] - nextViewport.southWest[0];
  const spanLng = nextViewport.northEast[1] - nextViewport.southWest[1];

  return (
    Math.abs(centerLat - lastCenterLat) < spanLat * 0.25 &&
    Math.abs(centerLng - lastCenterLng) < spanLng * 0.25 &&
    Math.abs(nextViewport.zoom - lastViewport.zoom) < 1
  );
}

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
  // Last spiderfied array, for referential stability across emits (see
  // spiderfyNearbyUsers). Last subscribed viewport, for the resubscribe
  // threshold in handleRegionChangeComplete.
  const prevSpiderfiedRef = useRef<UserLocation[]>([]);
  const lastViewportRef = useRef<MapViewport | null>(null);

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

  // Memoized so the memoized Map only re-renders when the location state
  // changes, not on every HomeScreen re-render.
  const region = useMemo(() => getMapRegion(location), [location]);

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

  // Helper to start watching a specific viewport frame. Discovery is
  // anchored on the user's own location (not the viewport center) and
  // free users are capped at 5 km at query time; see the inline notes.
  const subscribeToViewport = useCallback(
    (viewport: MapViewport) => {
      // 1. Unsubscribe from the previous viewport query
      if (unsubscribeViewportRef.current) {
        unsubscribeViewportRef.current();
        unsubscribeViewportRef.current = null;
      }

      // Free users are capped at 5 km no matter what radius is stored on
      // their profile (e.g. left over from a lapsed Premium period). The
      // settings screen disables the slider for free users, but the stored
      // value was never capped at query time, so free users could end up
      // searching beyond 5 km.
      const storedRadius =
        Number.parseInt(String(user?.discoveryRadius) ?? "5", 10) || 5;
      const isPremium = user?.hasPremium ?? false;
      const NEARBY_RADIUS_IN_METERS =
        (isPremium ? storedRadius : Math.min(storedRadius, 5)) * 1000;

      // Anchor discovery on the user's own location so panning the map
      // cannot push nearby users outside the radius circle (the old
      // viewport-center anchor made users vanish on pan/zoom).
      const anchor: [number, number] | undefined = userLocation
        ? [userLocation.latitude, userLocation.longitude]
        : undefined;

      // 2. Subscribe to the new viewport query
      const unsubscribe = userLocationRepository.watchViewportUsers(
        viewport,
        (users, totalCount) => {
          const filtered = users.filter(
            (u) => u.userId !== userLocation?.userId
          );

          const spiderfied = spiderfyNearbyUsers(
            filtered,
            prevSpiderfiedRef.current
          );

          // If every entry is the same object as last time, keep the
          // previous array reference so the memoized map skips re-rendering.
          const previousSpiderfied = prevSpiderfiedRef.current;
          const unchanged =
            spiderfied.length === previousSpiderfied.length &&
            spiderfied.every((entry, index) => entry === previousSpiderfied[index]);

          if (!unchanged) {
            prevSpiderfiedRef.current = spiderfied;
            setNearbyUsers(spiderfied);
          }
          setTotalUsersNearby(totalCount);
        },
        NEARBY_RADIUS_IN_METERS,
        anchor
      );

      unsubscribeViewportRef.current = unsubscribe;
      lastViewportRef.current = viewport;
    },
    [
      userLocation,
      user?.discoveryRadius,
      user?.hasPremium,
    ]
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
      let nextViewport: MapViewport;

      // Handle both custom ViewportData and raw react-native-maps Region objects
      if (data && data.southWest && data.northEast) {
        // If Map component already formatted it as ViewportData
        nextViewport = {
          southWest: data.southWest,
          northEast: data.northEast,
          zoom: data.zoom ?? 15,
        };
      } else {
        let latitude: number, longitude: number, latitudeDelta: number, longitudeDelta: number;

        if (data && typeof data.latitude === 'number' && typeof data.longitude === 'number') {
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

        nextViewport = {
          southWest,
          northEast,
          zoom: estimatedZoom,
        };
      }

      setCurrentZoom(nextViewport.zoom);

      // Skip resubscribing when the viewport barely moved (see
      // viewportBarelyMoved): the existing listeners still cover the
      // discovery circle around the user.
      const lastViewport = lastViewportRef.current;
      if (lastViewport && viewportBarelyMoved(lastViewport, nextViewport)) return;

      subscribeToViewport(nextViewport);
    },
    [subscribeToViewport, userLocation]
  );

  // Stable marker-tap handler: memoized so the memoized Map receives the
  // same callback reference on every render instead of a new inline
  // closure, which would defeat the map's memoization.
  const handleItemSelected = useCallback(
    async (selectedLocation: UserLocation) => {
      await Analytics.logEvent("map_user_selected", {
        user_id: selectedLocation.userId,
      });
      setSelectedUserLocation(selectedLocation);
    },
    []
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
        onItemSelected={handleItemSelected}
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