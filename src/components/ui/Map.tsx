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

const mapStyle = [
  {
    elementType: "geometry",
    stylers: [{ color: "#1d2c4d" }],
  },
  {
    elementType: "labels.text.fill",
    stylers: [{ color: "#8ec3b9" }],
  },
  {
    elementType: "labels.text.stroke",
    stylers: [{ color: "#1a3646" }],
  },
  {
    featureType: "administrative.country",
    elementType: "geometry.stroke",
    stylers: [{ color: "#4b6878" }],
  },
  {
    featureType: "administrative.land_parcel",
    elementType: "labels.text.fill",
    stylers: [{ color: "#64779e" }],
  },
  {
    featureType: "administrative.province",
    elementType: "geometry.stroke",
    stylers: [{ color: "#4b6878" }],
  },
  {
    featureType: "landscape.man_made",
    elementType: "geometry.stroke",
    stylers: [{ color: "#334e87" }],
  },
  {
    featureType: "landscape.natural",
    elementType: "geometry",
    stylers: [{ color: "#023e58" }],
  },
  {
    featureType: "poi",
    elementType: "geometry",
    stylers: [{ color: "#283d6a" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6f9ba5" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#1d2c4d" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry.fill",
    stylers: [{ color: "#023e58" }],
  },
  {
    featureType: "poi.park",
    elementType: "labels.text.fill",
    stylers: [{ color: "#3C7680" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#304a7d" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#98a5be" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#1d2c4d" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#2c6675" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#255763" }],
  },
  {
    featureType: "road.highway",
    elementType: "labels.text.fill",
    stylers: [{ color: "#b0d5ce" }],
  },
  {
    featureType: "road.highway",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#023e58" }],
  },
  {
    featureType: "transit",
    elementType: "labels.text.fill",
    stylers: [{ color: "#98a5be" }],
  },
  {
    featureType: "transit",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#1d2c4d" }],
  },
  {
    featureType: "transit.line",
    elementType: "geometry.fill",
    stylers: [{ color: "#283d6a" }],
  },
  {
    featureType: "transit.station",
    elementType: "geometry",
    stylers: [{ color: "#3a4762" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#0e1626" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#4e6d70" }],
  },
];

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
  return (
    <MapView
      provider={PROVIDER_GOOGLE}
      style={StyleSheet.absoluteFillObject}
      region={region}
      onRegionChangeComplete={onRegionChangeComplete}
      customMapStyle={mapStyle}
      showsUserLocation={false}
      showsMyLocationButton={false}
      showsCompass={false}
      showsScale={false}
      showsBuildings={false}
      showsIndoors={false}
      toolbarEnabled={false}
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
    </MapView>
  );
}