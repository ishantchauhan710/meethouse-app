import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { View } from "react-native";

import AppBottomSheet, {
    AppBottomSheetRef,
} from "../ui/AppBottomSheet";
import Button from "../ui/Button";
import ChipGroup from "../ui/ChipGroup";
import Pressable from "../ui/Pressable";
import Text from "../ui/Text";

export const MEETUP_PLACE_OPTIONS = [
    "☕ Cafe",
    "🍽️ Restaurant",
    "🍿 Cinema Hall",
    "🏋️ Gym",
    "🛍️ Mall",
    "🌳 Park",
    "🏠 Home",
    "🚗 Road trip",
    "🥾 Adventure Park",
    "🍻 Night out",
    "🎤 Event",
    "🎵 Concert",
] as const;

type Props = {
    value: string[];
    onChange: (value: string[]) => void;
    label?: string;
    max?: number;
};

export default function MeetupPlaceBottomSheet({
    value,
    onChange,
    label = "Where do you like to meet?",
    max = 3,
}: Props) {
    const sheetRef = useRef<AppBottomSheetRef>(null);

    const [draft, setDraft] = useState<string[]>(value);

    // Keep draft in sync with parent's value
    useEffect(() => {
        setDraft(value);
    }, [value]);

    const present = useCallback(() => {
        setDraft(value);
        sheetRef.current?.present();
    }, [value]);

    const handleDone = useCallback(() => {
        onChange(draft);
        sheetRef.current?.dismiss();
    }, [draft, onChange]);

    return (
        <>
            <View className="gap-2">
                <Text className="text-[15px] font-semibold text-foreground">
                    {label}
                </Text>

                <Pressable
                    onPress={present}
                    className="min-h-11 flex-row items-center rounded-2xl border border-border bg-background px-4"
                >
                    <View className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                        <MaterialCommunityIcons
                            name="map-marker-outline"
                            size={20}
                            color="#FF2D8D"
                        />
                    </View>

                    <View className="flex-1">
                        {value.length > 0 ? (
                            <View className="flex-row flex-wrap">
                                {value.map((place, index) => (
                                    <View
                                        key={place}
                                        className="rounded-full bg-primary/10 py-1"
                                    >
                                        <Text className="text-[13px] font-medium text-foreground">
                                            {place} {index < value.length - 1 && ", "}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        ) : (
                            <Text className="text-sm text-muted-foreground">
                                Select places you enjoy
                            </Text>
                        )}
                    </View>

                    <MaterialCommunityIcons
                        name="chevron-down"
                        size={22}
                        color="#71717A"
                    />
                </Pressable>
            </View>

            <AppBottomSheet
                ref={sheetRef}
                title="Where do you like to meet?"
                minHeight={500}
            >
                <View className="gap-5">
                    <View className="flex-row items-center justify-between">
                        <Text className="text-[13px] text-muted-foreground">
                            Pick your favorite places
                        </Text>

                        <Text className="text-[13px] font-semibold text-primary">
                            {draft.length}/{max}
                        </Text>
                    </View>

                    <ChipGroup
                        options={MEETUP_PLACE_OPTIONS}
                        value={draft}
                        onChange={setDraft}
                        max={max}
                    />

                    <Button onPress={handleDone}>
                        Done
                    </Button>
                </View>
            </AppBottomSheet>
        </>
    );
}