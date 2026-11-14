import { useTheme } from "@/src/providers/ThemeProvider";
import { UserLocation } from "@/src/types/db";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  View
} from "react-native";
import MapView, {
  PROVIDER_GOOGLE,
  Region
} from "react-native-maps";
import Supercluster from "supercluster";
import ClusterMarker from "./ClusterMarker";
import UserMarker from "./UserMarker";

const CURRENT_USER_MARKER_SIZE = 52;
const CURRENT_USER_BORDER_WIDTH = 2;

const NEARBY_USER_MARKER_SIZE = 52;
const NEARBY_USER_BORDER_WIDTH = 2;

const CURRENT_LOCATION_DELTA = {
  latitudeDelta: 0.001,
  longitudeDelta: 0.001,
};

const CURRENT_LOCATION_ANIMATION_DURATION = 500;

const MAX_RENDERED = 80;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

interface MapProps {
  region: Region;
  currentUserLocation?: UserLocation | null;
  nearbyUsers: UserLocation[];
  onRegionChangeComplete?: (region: Region) => void;
  onItemSelected: (userLocation: UserLocation) => void;
}

export default function Map({
  region,
  currentUserLocation,
  nearbyUsers,
  onRegionChangeComplete,
  onItemSelected,
}: MapProps) {
  const theme = useTheme();
  const mapRef = useRef<MapView>(null);

  const jumpToCurrentLocation = () => {
    if (!currentUserLocation) {
      return;
    }

    mapRef.current?.animateToRegion(
      {
        latitude: currentUserLocation.latitude,
        longitude: currentUserLocation.longitude,
        ...CURRENT_LOCATION_DELTA,
      },
      CURRENT_LOCATION_ANIMATION_DURATION
    );
  };

  // Current visible area, updated when the user stops panning or zooming
  const [viewport, setViewport] = useState<Region>(region);

  const handleRegionChangeComplete = useCallback(
    (r: Region) => {
      setViewport(r);
      onRegionChangeComplete?.(r);
    },
    [onRegionChangeComplete]
  );

  // 1) Build the cluster index only when the users list changes
  const index = useMemo(() => {
    const sc = new Supercluster<{ u: UserLocation }>({
      radius: 50,     // px: markers closer than this merge
      maxZoom: 16,    // beyond this zoom, no clustering
      minPoints: 3,   // fewer than 3 nearby users stay as individual markers
    });
    sc.load(
      nearbyUsers.map((u) => ({
        type: "Feature" as const,
        properties: { u },
        geometry: { type: "Point" as const, coordinates: [u.longitude, u.latitude] },
      }))
    );
    return sc;
  }, [nearbyUsers]);

  // 2) Ask the index for what's inside the viewport at the current zoom
  const items = useMemo(() => {
    const zoom = clamp(Math.round(Math.log2(360 / viewport.longitudeDelta)), 0, 20);
    const padLat = viewport.latitudeDelta * 0.7;   // slight padding so edge markers don't pop in
    const padLng = viewport.longitudeDelta * 0.7;

    const data = index
      .getClusters(
        [
          clamp(viewport.longitude - padLng, -180, 180),
          clamp(viewport.latitude - padLat, -85, 85),
          clamp(viewport.longitude + padLng, -180, 180),
          clamp(viewport.latitude + padLat, -85, 85),
        ],
        zoom
      )
      .slice(0, MAX_RENDERED);

    console.log("Data: ", data)
    return data;
  }, [index, viewport]);

  // 3) Tap a cluster to zoom in until it breaks apart
  const zoomIntoCluster = (clusterId: number, lat: number, lng: number) => {
    const z = Math.min(index.getClusterExpansionZoom(clusterId), 20);
    const delta = 360 / Math.pow(2, z);
    mapRef.current?.animateToRegion(
      { latitude: lat, longitude: lng, latitudeDelta: delta, longitudeDelta: delta },
      350
    );
  };

  return (
    <View className="flex-1">
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFillObject}
        initialRegion={region}                           // was: region={region}
        region={region}
        onRegionChangeComplete={handleRegionChangeComplete}
        showsUserLocation={false}
        showsMyLocationButton={false}
        showsCompass={true}
        rotateEnabled={true}
        showsScale
        showsTraffic={false}
        showsBuildings
        showsIndoors
        showsIndoorLevelPicker
        toolbarEnabled={false}
        zoomEnabled
        zoomControlEnabled
        rotateEnabled
        scrollEnabled
        pitchEnabled
        loadingEnabled
        loadingIndicatorColor={theme.primary}
        loadingBackgroundColor={theme.background}
        userInterfaceStyle="dark"
        moveOnMarkerPress
        cacheEnabled={false}
      >
        {currentUserLocation && (
          <UserMarker
            userLocation={currentUserLocation}
            label="You"
            size={CURRENT_USER_MARKER_SIZE}
            borderWidth={CURRENT_USER_BORDER_WIDTH}
            onItemSelected={onItemSelected}
          />
        )}

        {items.map((f) => {
          const [lng, lat] = f.geometry.coordinates;

          if ((f.properties as any).cluster) {
            const id = f.id as number;
            return (
              <ClusterMarker
                key={`c-${id}`}
                latitude={lat}
                longitude={lng}
                count={(f.properties as any).point_count}
                onPress={() => zoomIntoCluster(id, lat, lng)}
              />
            );
          }

          const u = (f.properties as any).u as UserLocation;
          return (
            <UserMarker
              key={`u-${u.userId}`}
              userLocation={u}
              label={u.user?.displayName ?? ""}
              size={NEARBY_USER_MARKER_SIZE}
              borderWidth={NEARBY_USER_BORDER_WIDTH}
              onItemSelected={onItemSelected}
              distance={u.distance}
            />
          );
        })}
      </MapView>

      {currentUserLocation && (
        <Pressable
          onPress={jumpToCurrentLocation}
          className="absolute bottom-6 right-3 mb-24 h-12 w-12 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-lg"
          style={({ pressed }) => ({
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <MaterialCommunityIcons
            name="crosshairs-gps"
            size={23}
            color={theme.accent}
          />
        </Pressable>
      )}
    </View>
  );
}