import { Ionicons } from "@expo/vector-icons";
import { Linking, Platform, View } from "react-native";
import AppBottomSheet, { AppBottomSheetRef } from "../ui/AppBottomSheet";
import Button from "../ui/Button";
import Pressable from "../ui/Pressable";
import { HStack, VStack } from "../ui/Stack";
import Text from "../ui/Text";

type PanicModeBottomSheetProps = {
    sheetRef: React.RefObject<AppBottomSheetRef | null>;
};

function openMap(searchQuery: string) {
    const query = encodeURIComponent(searchQuery);

    const url =
        Platform.OS === "android"
            ? `google.navigation:q=${query}`
            : `comgooglemaps://?q=${query}`;

    Linking.openURL(url).catch(() => {
        Linking.openURL(
            `https://www.google.com/maps/search/?api=1&query=${query}`
        );
    });
}
function callNumber(number: string) {
    Linking.openURL(`tel:${number}`);
}

type NearbyPlaceProps = {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    description: string;
    searchQuery: string;
};

function NearbyPlace({
    icon,
    title,
    description,
    searchQuery,
}: NearbyPlaceProps) {
    return (
        <Pressable
            onPress={() => openMap(searchQuery)}
            className="rounded-2xl border border-border bg-card p-4"
        >
            <HStack align="center" gap="md">
                <View className="h-11 w-11 items-center justify-center rounded-full bg-background">
                    <Ionicons
                        name={icon}
                        size={23}
                        className="text-primary"
                    />
                </View>

                <VStack
                    gap="xs"
                    className="flex-1"
                >
                    <Text className="font-semibold text-foreground">
                        {title}
                    </Text>

                    <Text className="text-xs text-muted-foreground">
                        {description}
                    </Text>
                </VStack>

                <Ionicons
                    name="chevron-forward"
                    size={20}
                    className="text-muted-foreground"
                />
            </HStack>
        </Pressable>
    );
}

export default function PanicModeBottomSheet({
    sheetRef,
}: PanicModeBottomSheetProps) {
    return (
        <AppBottomSheet
            ref={sheetRef}
            title="Panic Mode"
            minHeight={500}
            gap="md"
        >
            {/* Emergency message */}
            <View className="rounded-3xl bg-red-50 p-5">
                <HStack align="center" gap="md">
                    <View className="h-12 w-12 items-center justify-center rounded-full bg-red-100">
                        <Ionicons
                            name="warning-outline"
                            size={27}
                            color="#DC2626"
                        />
                    </View>

                    <VStack
                        gap="xs"
                        className="flex-1"
                    >
                        <Text className="text-base font-bold text-red-700">
                            Need immediate help?
                        </Text>

                        <Text className="text-sm leading-5 text-red-600">
                            Call emergency services or find a nearby
                            safe place.
                        </Text>
                    </VStack>
                </HStack>
            </View>

            <VStack gap="sm">

                {/* National Emergency */}
                <Button
                    startIcon="call-outline"
                    onPress={() => callNumber("112")}
                    variant="accent"
                >
                    Call 112 (Emergency)
                </Button>

                {/* Women Helpline */}
                <Button
                    startIcon="female-outline"
                    onPress={() => callNumber("1091")}
                >
                    Call 1091 (Women Helpline)
                </Button>



                {/* Ambulance */}
                {/* <Button
                    startIcon="medkit-outline"
                    onPress={() => callNumber("108")}
                    variant="secondary"
                >
                    Call 108 (Ambulance)
                </Button> */}


            </VStack>


            {/* Nearby */}
            <VStack gap="sm">
                <Text className="text-sm font-semibold text-muted-foreground">
                    Find nearby
                </Text>


                <NearbyPlace
                    icon="shield-checkmark-outline"
                    title="Nearby Police"
                    description="Find the nearest police station"
                    searchQuery="police station"
                />

                <NearbyPlace
                    icon="train-outline"
                    title="Nearby Metro Stations"
                    description="Find the nearest metro station"
                    searchQuery="metro station"
                />

                <NearbyPlace
                    icon="medkit-outline"
                    title="Nearby Hospitals"
                    description="Find nearby medical assistance"
                    searchQuery="hospital"
                />

                <NearbyPlace
                    icon="storefront-outline"
                    title="Nearby Malls"
                    description="Find a nearby public place"
                    searchQuery="shopping mall"
                />


            </VStack>

            {/* Open map */}
            <Pressable
                onPress={() => openMap("safe public places")}
                className="rounded-2xl bg-background p-4"
            >
                <HStack align="center" gap="md">
                    <View className="h-11 w-11 items-center justify-center rounded-full bg-card">
                        <Ionicons
                            name="map-outline"
                            size={23}
                            className="text-primary"
                        />
                    </View>

                    <VStack
                        gap="xs"
                        className="flex-1"
                    >
                        <Text className="font-semibold text-foreground">
                            Open Map
                        </Text>

                        <Text className="text-xs text-muted-foreground">
                            Explore nearby places on the map
                        </Text>
                    </VStack>

                    <Ionicons
                        name="arrow-forward-outline"
                        size={20}
                        className="text-primary"
                    />
                </HStack>
            </Pressable>

            {/* Safety note */}
            <HStack
                align="center"
                gap="sm"
                className="px-1"
            >
                <Ionicons
                    name="information-circle-outline"
                    size={18}
                    className="text-muted-foreground"
                />

                <Text className="flex-1 text-xs leading-4 text-muted-foreground">
                    If you are in immediate danger, call emergency
                    services first.
                </Text>
            </HStack>
        </AppBottomSheet>
    );
}
