import { StyleSheet, View } from "react-native";
import MapView, {
    Marker,
    PROVIDER_GOOGLE,
} from "react-native-maps";

import { useState } from "react";
import { Image } from "react-native";
import MeetCard from "../components/home/MeetCard";
import LocationPermissionSheet from "../components/sheets/LocationPermissionSheet";
import { useCurrentLocation } from "../hooks/useCurrentLocation";
import { getMockNearbyUsers } from "../lib/mock";
import { UserLocation } from "../types/location";
import { User } from "../types/user";

export default function HomeScreen() {

    const DEFAULT_LOCATION: UserLocation = {
        latitude: 28.6139,
        longitude: 77.209,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
    }

    const { location, refresh } =
        useCurrentLocation();

    const nearbyUsers = getMockNearbyUsers();

    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [distance, setDistance] = useState<string | null>(null);

    const selectUser = (user: User, distance: string) => {
        setSelectedUser(user);
        setDistance(distance);
    };

    const clearUser = () => {
        setSelectedUser(null);
        setDistance(null);
    }


    return (
        <View className="flex-1">
            <MapView
                provider={PROVIDER_GOOGLE}
                style={StyleSheet.absoluteFillObject}
                showsCompass={false}
                showsScale={false}
                showsTraffic={false}
                showsBuildings
                showsUserLocation={!!location}
                showsMyLocationButton={false}
                toolbarEnabled={false}
                region={DEFAULT_LOCATION as any}
            >
                {nearbyUsers.map(({ user, presence }, index) => (
                    <Marker
                        key={user.id}
                        coordinate={{
                            latitude: presence.latitude,
                            longitude: presence.longitude,
                        }}
                        anchor={{ x: 0.5, y: 1 }}
                        onPress={() => {
                            selectUser(user, `100m away`);
                        }}
                    >
                        <View className="items-center">
                            <Image
                                source={{ uri: user.profilePictureUrl }}
                                className="h-[34px] w-[34px] rounded-full border border-secondary bg-gray-200"
                            />
                        </View>
                    </Marker>
                ))}
            </MapView>

            <View className="absolute bottom-0 left-0 right-0 w-full">
                {selectedUser && distance && (
                    <MeetCard user={selectedUser} distance={distance} onClose={clearUser} />
                )}
            </View>

            <LocationPermissionSheet
                alwaysOpen={!location}
                onAllow={refresh}
            />
        </View>
    );
}