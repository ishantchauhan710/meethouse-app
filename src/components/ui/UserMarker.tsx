import { UserLocation } from "@/src/types/db";
import { formatDistance } from "@/src/util/location";
import { View } from "react-native";
import { Marker } from "react-native-maps";
import { AppImage } from "./Image";
import Text from "./Text";

interface UserMarkerProps {
    userLocation: UserLocation;
    label: string;
    size: number;
    borderWidth: number;
    onItemSelected: (userLocation: UserLocation) => void;
    distance?: string;
}


export default function UserMarker({
    userLocation,
    label,
    size,
    borderWidth,
    onItemSelected,
    distance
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
                <AppImage
                    source={imageUri}
                    className="border-white bg-gray-200"
                    style={{
                        width: size,
                        height: size ,
                        borderRadius: size / 2,
                        borderWidth,
                        borderColor: "#fff",
                    }}
                />

                <View className="mt-1 rounded-full bg-black/80 px-3 py-1">
                    <Text className="text-xs text-center font-semibold text-white">
                        {label}
                    </Text>
                    {distance && <Text className="text-xs text-center text-muted scale-[0.9]">
                        {formatDistance(distance)}
                    </Text>}
                </View>
            </View>
        </Marker>
    );
}