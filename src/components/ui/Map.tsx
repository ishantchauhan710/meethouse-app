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
}

interface UserMarkerProps {
    userLocation: UserLocation;
    label: string;
    size: number;
    borderWidth: number;
}

function UserMarker({
    userLocation,
    label,
    size,
    borderWidth,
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
}: MapProps) {
    return (
        <MapView
            provider={PROVIDER_GOOGLE}
            style={StyleSheet.absoluteFillObject}
            region={region}
            onRegionChangeComplete={onRegionChangeComplete}
            showsUserLocation={false}
            showsMyLocationButton
            showsBuildings
            showsCompass={false}
            showsScale={false}
            showsTraffic={false}
            toolbarEnabled={false}
            userInterfaceStyle="light"
        >
            {currentUserLocation && (
                <UserMarker
                    userLocation={currentUserLocation}
                    label="You"
                    size={64}
                    borderWidth={3}
                />
            )}

            {nearbyUsers.map((user) => (
                <UserMarker
                    key={user?.user?.id}
                    userLocation={user}
                    label={user?.user?.displayName || ""}
                    size={56}
                    borderWidth={2}
                />
            ))}
        </MapView>
    );
}