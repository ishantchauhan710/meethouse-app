import { useTheme } from "@/src/providers/ThemeProvider";
import { UserLocation } from "@/src/types/db";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRef } from "react";
import {
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import MapView, {
    Marker,
    PROVIDER_GOOGLE,
    Region,
} from "react-native-maps";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const CURRENT_USER_MARKER_SIZE = 64;
const CURRENT_USER_BORDER_WIDTH = 3;

const NEARBY_USER_MARKER_SIZE = 56;
const NEARBY_USER_BORDER_WIDTH = 2;

const CURRENT_LOCATION_DELTA = {
  latitudeDelta: 0.001,
  longitudeDelta: 0.001,
};

const CURRENT_LOCATION_ANIMATION_DURATION = 500;

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface MapProps {
  region: Region;
  currentUserLocation?: UserLocation | null;
  nearbyUsers: UserLocation[];
  onRegionChangeComplete?: (region: Region) => void;
  onItemSelected: (userLocation: UserLocation) => void;
}

interface UserMarkerProps {
  userLocation: UserLocation;
  label: string;
  size: number;
  borderWidth: number;
  onItemSelected: (userLocation: UserLocation) => void;
}

// -----------------------------------------------------------------------------
// User Marker
// -----------------------------------------------------------------------------

function UserMarker({
  userLocation,
  label,
  size,
  borderWidth,
  onItemSelected,
}: UserMarkerProps) {
  const displayName = userLocation.user?.displayName || "";

  const imageUri =
    userLocation.user?.profilePictureUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}`;

  const handlePress = () => {
    onItemSelected(userLocation);
  };

  return (
    <Marker
      coordinate={{
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
      }}
      anchor={{ x: 0.5, y: 0.5 }}
      onPress={handlePress}
    >
      <View className="items-center pb-8">
        <Image
          source={{ uri: imageUri }}
          className="border-white bg-gray-200"
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth,
          }}
        />

        <View className="mt-1 rounded-full bg-black/80 px-3 py-1">
          <Text className="text-xs font-semibold text-white">
            {label}
          </Text>
        </View>
      </View>
    </Marker>
  );
}

// -----------------------------------------------------------------------------
// Map
// -----------------------------------------------------------------------------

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
        showsCompass
        showsScale
        showsTraffic={false}
        showsBuildings
        showsIndoors
        showsIndoorLevelPicker
        toolbarEnabled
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

        {nearbyUsers.map((user, index) => (
          <UserMarker
            key={user.user?.id ?? `nearby-user-${index}`}
            userLocation={user}
            label={user.user?.displayName ?? ""}
            size={NEARBY_USER_MARKER_SIZE}
            borderWidth={NEARBY_USER_BORDER_WIDTH}
            onItemSelected={onItemSelected}
          />
        ))}
      </MapView>

      {currentUserLocation && (
        <Pressable
          onPress={jumpToCurrentLocation}
          className="absolute bottom-6 right-4 mb-24 h-12 w-12 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-lg"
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