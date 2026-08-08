import { useTheme } from "@/src/providers/ThemeProvider";
import { UserLocation } from "@/src/types/db";
import { Image, StyleSheet, Text, View } from "react-native";
import MapView, {
  Marker,
  PROVIDER_GOOGLE,
  Region,
} from "react-native-maps";

interface MapProps {
  region: Region;
  currentUserLocation?: UserLocation | null;
  nearbyUsers: UserLocation[];
  onRegionChangeComplete: (region: Region) => void;
  onItemSelected: (userLocation: UserLocation) => void;
}

interface UserMarkerProps {
  userLocation: UserLocation;
  label: string;
  size: number;
  borderWidth: number;
  onItemSelected: (userLocation: UserLocation) => void;
}

export function UserMarker({
  userLocation,
  label,
  size,
  borderWidth,
  onItemSelected,
}: UserMarkerProps) {
  const imageUri =
    userLocation.user?.profilePictureUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      userLocation.user?.displayName || ""
    )}`;

  return (
    <Marker
      coordinate={{
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
      }}
      anchor={{ x: 0.5, y: 0.5 }}
      onPress={() => {
        console.log("onItemSelected", userLocation);
        onItemSelected(userLocation);
      }}
    >
      <View className="items-center pb-8">
        <Image
          source={{ uri: imageUri }}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth,
          }}
          className="border-white bg-gray-200"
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

export default function Map({
  region,
  currentUserLocation,
  nearbyUsers,
  onRegionChangeComplete,
  onItemSelected,
}: MapProps) {


  const theme = useTheme();

  return (
    <MapView
      provider={PROVIDER_GOOGLE}
      style={StyleSheet.absoluteFillObject}
      region={region}
      onRegionChangeComplete={onRegionChangeComplete}

      // User location
      showsUserLocation={false}
      showsMyLocationButton={true}

      // Map controls
      showsCompass={true}
      showsScale={true}
      showsTraffic={false}

      // Buildings / 3D / indoor
      showsBuildings={true}
      showsIndoors={true}
      showsIndoorLevelPicker={true}

      // Google Maps UI
      toolbarEnabled={true}
      zoomEnabled={true}
      zoomControlEnabled={true}
      rotateEnabled={true}
      scrollEnabled={true}
      pitchEnabled={true}

      // Better interaction
      loadingEnabled={true}
      loadingIndicatorColor={theme.primary}
      loadingBackgroundColor={theme.background}

      // Keep map light
      userInterfaceStyle="light"

      // Android
      moveOnMarkerPress={true}
      cacheEnabled={false}
    >
      {/* Current User */}
      {currentUserLocation && (
        <UserMarker
          userLocation={currentUserLocation}
          label="You"
          size={64}
          borderWidth={3}
          onItemSelected={onItemSelected}
        />
      )}

      {/* Nearby Users */}
      {nearbyUsers.map((user, index) => (
        <UserMarker
          key={user?.user?.id || `nearby-user-${index}`}
          userLocation={user}
          label={user?.user?.displayName || ""}
          size={56}
          borderWidth={2}
          onItemSelected={onItemSelected}
        />
      ))}
    </ MapView>
  );
}