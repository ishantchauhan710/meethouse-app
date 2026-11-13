import { useTheme } from "@/src/providers/ThemeProvider";
import { UserLocation } from "@/src/types/db";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { memo, useRef } from "react";
import {
  Pressable,
  StyleSheet,
  View
} from "react-native";
import MapView, {
  PROVIDER_GOOGLE,
  Region
} from "react-native-maps";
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

interface MapProps {
  region: Region;
  currentUserLocation?: UserLocation | null;
  nearbyUsers: UserLocation[];
  onRegionChangeComplete?: (region: Region) => void;
  onItemSelected: (userLocation: UserLocation) => void;
}

function Map({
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

  return (
    <View className="flex-1">
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFillObject}
        region={region}
        onRegionChangeComplete={onRegionChangeComplete}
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

        {nearbyUsers.map((user, index) => (
          <UserMarker
            key={user.user?.id ?? `nearby-user-${index}`}
            userLocation={user}
            label={user.user?.displayName ?? ""}
            size={NEARBY_USER_MARKER_SIZE}
            borderWidth={NEARBY_USER_BORDER_WIDTH}
            onItemSelected={onItemSelected}
            distance={user.distance}
          />
        ))}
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

// Memoized: HomeScreen keeps region, nearbyUsers and both callbacks
// referentially stable, so unrelated HomeScreen re-renders (header count,
// refresh state) no longer re-render the whole map and its markers.
export default memo(Map);