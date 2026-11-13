import { UserLocation } from "@/src/types/db";
import { formatDistance } from "@/src/util/location";
import { memo, useEffect, useState } from "react";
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


function UserMarker({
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

    // Custom marker views are re-rendered to a bitmap on every state change
    // unless tracking is frozen. Freeze it once the avatar has painted, and
    // briefly re-enable it when the label changes so the new text paints.
    const [tracksViewChanges, setTracksViewChanges] = useState(true);

    useEffect(() => {
        setTracksViewChanges(true);
        const timer = setTimeout(() => setTracksViewChanges(false), 500);
        return () => clearTimeout(timer);
    }, [label, distance]);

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
            tracksViewChanges={tracksViewChanges}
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
                            height: size ,
                            borderRadius: size / 2,
                            borderWidth,
                            borderColor: "#fff",
                        }}
                        onLoad={() => setTracksViewChanges(false)}
                        onError={() => setTracksViewChanges(false)}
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

// Custom memo comparison: a marker only re-renders when its position,
// profile, label, size or distance actually changed. Firestore snapshots
// rebuild every location object on each update, so the default shallow
// comparison would re-render every marker on every emit.
// onItemSelected is intentionally ignored: the handler's behaviour is
// stable (log an event, then select the user), and comparing it would
// defeat memoization whenever the parent recreates the callback.
function areEqual(prev: UserMarkerProps, next: UserMarkerProps): boolean {
    const prevLocation = prev.userLocation;
    const nextLocation = next.userLocation;

    return (
        prevLocation.userId === nextLocation.userId &&
        prevLocation.latitude === nextLocation.latitude &&
        prevLocation.longitude === nextLocation.longitude &&
        prevLocation.user?.displayName === nextLocation.user?.displayName &&
        prevLocation.user?.profilePictureUrl === nextLocation.user?.profilePictureUrl &&
        prev.label === next.label &&
        prev.size === next.size &&
        prev.borderWidth === next.borderWidth &&
        prev.distance === next.distance
    );
}

export default memo(UserMarker, areEqual);
