import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Switch, View } from "react-native";

import LocationPicker, {
    DiscoveryLocation,
} from "../components/picker/LocationPicker";

import RadiusSlider from "../components/picker/RadiusPicker";

import AppScreen from "../components/ui/AppScreen";
import { HStack, VStack } from "../components/ui/Stack";
import Text from "../components/ui/Text";
import { useTheme } from "../providers/ThemeProvider";
import { userRepository } from "../repository";
import { useUserStore } from "../store/user";
import { verifyPremium } from "../util/premium";

export default function DiscoverySettingsScreen() {
    const theme = useTheme();

    const user = useUserStore(state => state.user);

    const [radius, setRadius] = useState(
        user?.discoveryRadius ?? 5,
    );

    const [useCustomLocation, setUseCustomLocation] =
        useState(
            user?.useCustomLocation ?? false,
        );

    const [location, setLocation] =
        useState<DiscoveryLocation>({
            city:
                user?.customLocationCity ??
                "Delhi",

            country: user?.customLocationCountry ?? "India",

            countryCode:
                user?.customLocationCountryCode ??
                "IN",

            stateCode:
                user?.customLocationStateCode ??
                "DL",

            latitude:
                user?.customLocationLatitude ?? 28.7041,

            longitude:
                user?.customLocationLongitude ?? 77.1025,
        });

    const isPremium = user?.hasPremium ?? false;

    return (
        <AppScreen
            scrollable
            showHeader
            showBackButton
        >
            <VStack
                gap="none"
                className="pb-12"
            >
                {/* Header */}
                <VStack gap="xs">
                    <Text className="text-2xl font-bold text-foreground">
                        Discovery Settings
                    </Text>

                    <Text className="text-base leading-6 text-muted-foreground">
                        Choose where and how far you want
                        to discover people.
                    </Text>
                </VStack>

                {/* Location */}
                <VStack
                    gap="none"
                    className="mt-8"
                >
                    <Text className="mb-3 px-1 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Location
                    </Text>

                    {/* Custom location toggle */}
                    <View className="rounded-xl border border-border bg-muted/30 px-4 py-4">
                        <HStack
                            align="center"
                            gap="md"
                        >
                            <View className="h-11 w-11 items-center justify-center rounded-full bg-muted">
                                <Ionicons
                                    name="location-outline"
                                    size={21}
                                />
                            </View>

                            <View className="flex-1">
                                <Text className="text-base font-semibold text-foreground">
                                    Use custom location
                                </Text>

                                <Text className="mt-0.5 text-sm text-muted-foreground">
                                    Discover people around a
                                    specific city
                                </Text>
                            </View>

                            <Switch
                                value={useCustomLocation}
                                onValueChange={async value => {

                                    if (!verifyPremium()) return;

                                    setUseCustomLocation(value);

                                    if (!user?.id) return;

                                    await userRepository.updateUser(user.id, {
                                        useCustomLocation: value,
                                    });
                                }}
                                trackColor={{
                                    false: "#D4D4D8",
                                    true: theme.primary,
                                }}
                                thumbColor="#FFFFFF"
                            />
                        </HStack>
                    </View>

                    {/* Custom location picker */}
                    {useCustomLocation && (
                        <View className="mt-3">
                            <LocationPicker
                                value={location}
                                onChange={async newLocation => {
                                    setLocation(newLocation);

                                    if (!user?.id) return;

                                    await userRepository.updateUser(user.id, {
                                        customLocationCountryCode:
                                            newLocation.countryCode,

                                        customLocationCountry:
                                            newLocation.country,

                                        customLocationStateCode:
                                            newLocation.stateCode,

                                        customLocationCity:
                                            newLocation.city,

                                        customLocationLatitude: parseFloat(newLocation.latitude!),

                                        customLocationLongitude: parseFloat(newLocation.longitude!),
                                    });
                                }}
                                maxResults={20}
                                debounceMs={300}
                            />
                        </View>
                    )}

                    {/* Current location */}
                    {!useCustomLocation && (
                        <HStack
                            gap="sm"
                            className="mt-3 px-1"
                        >
                            <Ionicons
                                name="navigate-outline"
                                size={17}
                            />

                            <Text className="flex-1 text-[13px] leading-5 text-muted-foreground">
                                Discovery will use your current
                                location.
                            </Text>
                        </HStack>
                    )}
                </VStack>

                {/* Radius */}
                <View className="mt-8">
                    <RadiusSlider
                        value={radius}
                        disabled={!isPremium}
                        onChange={value => {
                            // if (!verifyPremium()) return;
                            setRadius(Math.round(value))
                        }
                        }
                        onChangeComplete={async value => {
                            if (!verifyPremium()) {
                                setRadius(user?.discoveryRadius ?? 5);
                                return;
                            }
                            const newRadius = Math.round(value);

                            setRadius(newRadius);

                            if (!user?.id) return;

                            await userRepository.updateUser(user.id, {
                                discoveryRadius: newRadius,
                            });
                        }}
                        minimum={1}
                        maximum={25}
                        step={1}
                        title="Discovery Radius"
                        description={
                            useCustomLocation
                                ? `Show people near ${location.city}`
                                : "Show people near your current location"
                        }
                    />
                </View>

                {/* Privacy info */}
                <HStack
                    gap="sm"
                    className="mt-5 px-1"
                >
                    <Ionicons
                        name="information-circle-outline"
                        size={18}
                    />

                    <Text className="flex-1 text-[13px] leading-5 text-muted-foreground">
                        Only an approximate area (about 100 m)
                        is used for discovery. Your exact
                        location is never stored or shown
                        to other people.
                    </Text>
                </HStack>
            </VStack>
        </AppScreen>
    );
}