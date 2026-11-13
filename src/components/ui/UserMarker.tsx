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

// First letters of the first two name words, for the local avatar
// fallback. Initials render on-device so display names are never
// sent to an external avatar service.
function getInitials(displayName: string): string {
    return displayName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((namePart) => namePart[0])
        .join("")
        .toUpperCase();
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

    const profilePictureUrl = userLocation.user?.profilePictureUrl;

    const initials = getInitials(displayName);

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
                {/* No photo: render initials locally instead of
                    fetching an avatar from an external service. */}
                {profilePictureUrl ? (
                    <AppImage
                        source={profilePictureUrl}
                        className="border-white bg-gray-200"
                        style={{
                            width: size,
                            height: size,
                            borderRadius: size / 2,
                            borderWidth,
                            borderColor: "#fff",
                        }}
                    />
                ) : (
                    <View
                        className="items-center justify-center bg-primary"
                        style={{
                            width: size,
                            height: size,
                            borderRadius: size / 2,
                            borderWidth,
                            borderColor: "#fff",
                        }}
                    >
                        <Text
                            className="font-semibold text-white"
                            style={{ fontSize: size * 0.4 }}
                        >
                            {initials || "?"}
                        </Text>
                    </View>
                )}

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