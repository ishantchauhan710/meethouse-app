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

export const VIBE_OPTIONS = [
    "Introvert",
    "Ambivert",
    "Chill",
    "Adventurous",
    "Curious",
    "Creative",
    "Workaholic",
    "Night owl",
    "Early bird",
];

type Props = {
    value: string[];
    onChange: (value: string[]) => void;
    label?: string;
    max?: number;
};

export default function VibeBottomSheet({
    value,
    onChange,
    label = "Your vibe",
    max = 3,
}: Props) {
    const sheetRef = useRef<AppBottomSheetRef>(null);

    const [draft, setDraft] = useState<string[]>(value);

    // Keep draft in sync with the parent's value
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
                            name="creation"
                            size={20}
                            color="#FF2D8D"
                        />
                    </View>

                    <View className="flex-1">
                        {value.length > 0 ? (
                            <View className="flex-row flex-wrap">
                                {value.map((vibe, index) => (
                                    <View
                                        key={vibe}
                                        className="rounded-full bg-primary/10 py-1"
                                    >
                                        <Text className="text-md font-medium text-foreground">
                                            {vibe}
                                            {index < value.length - 1 && ", "}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        ) : (
                            <Text className="text-sm text-muted-foreground">
                                Select your vibe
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
                title="Your vibe"
                minHeight={430}
            >
                <View className="gap-5">
                    <View className="flex-row items-center justify-between">
                        <Text className="text-[13px] text-muted-foreground">
                            Pick what describes you
                        </Text>

                        <Text className="text-[13px] font-semibold text-primary">
                            {draft.length}/{max}
                        </Text>
                    </View>

                    <ChipGroup
                        options={VIBE_OPTIONS}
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