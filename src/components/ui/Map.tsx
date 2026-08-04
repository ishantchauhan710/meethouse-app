import { LocatedUser } from "@/src/types/app";
import { Image, StyleSheet, Text, View } from "react-native";
import MapView, {
    Marker,
    PROVIDER_GOOGLE,
    Region,
} from "react-native-maps";

interface MapProps {
    region: Region;
    currentUser?: LocatedUser | null;
    users: LocatedUser[];
    onRegionChangeComplete: (region: Region) => void;
}

export default function Map({
    region,
    currentUser,
    users,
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
            {/* Current User */}
            {currentUser && (
                <Marker
                    coordinate={{
                        latitude: currentUser.location.latitude,
                        longitude: currentUser.location.longitude,
                    }}
                    anchor={{ x: 0.5, y: 1 }}
                >
                    <View className="items-center">
                        <View className="mb-2 rounded-full bg-black/80 px-3 py-1">
                            <Text className="text-xs font-semibold text-white">
                                You
                            </Text>
                        </View>

                        <Image
                            source={{
                                uri:
                                    currentUser.user.profilePictureUrl ||
                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                        currentUser.user.displayName
                                    )}`,
                            }}
                            className="h-16 w-16 rounded-full border-[3px] border-white bg-gray-200"
                        />

                        <View className="-mt-1 h-3 w-3 rotate-45 border-r border-b border-gray-200 bg-white" />
                    </View>
                </Marker>
            )}

            {/* Nearby Users */}
            {users.map((user) => (
                <Marker
                    key={user.user.id}
                    coordinate={{
                        latitude: user.location.latitude,
                        longitude: user.location.longitude,
                    }}
                    anchor={{ x: 0.5, y: 1 }}
                >
                    <View className="items-center">
                        <View className="mb-2 rounded-full bg-black/80 px-3 py-1">
                            <Text className="text-xs font-semibold text-white">
                                {user.user.displayName}
                            </Text>
                        </View>

                        <Image
                            source={{
                                uri:
                                    user.user.profilePictureUrl ||
                                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                        user.user.displayName
                                    )}`,
                            }}
                            className="h-14 w-14 rounded-full border-[2px] border-white bg-gray-200"
                        />

                        <View className="-mt-1 h-3 w-3 rotate-45 border-r border-b border-gray-200 bg-white" />
                    </View>
                </Marker>
            ))}
        </MapView>
    );
}