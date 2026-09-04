import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useCallback, useMemo, useRef, useState } from "react";
import { TextInput, View } from "react-native";

import AppBottomSheet, {
    AppBottomSheetRef,
} from "../ui/AppBottomSheet";
import Button from "../ui/Button";
import ChipGroup from "../ui/ChipGroup";
import Pressable from "../ui/Pressable";
import Text from "../ui/Text";

export const LANGUAGE_OPTIONS = [
    "English",
    "Hindi",
    "Bengali",
    "Telugu",
    "Marathi",
    "Tamil",
    "Gujarati",
    "Urdu",
    "Kannada",
    "Malayalam",
    "Punjabi",
    "Odia",
    "Assamese",
    "Sanskrit",
    "French",
    "German",
    "Spanish",
    "Italian",
    "Portuguese",
    "Russian",
    "Arabic",
    "Chinese",
    "Japanese",
    "Korean",
].sort();

type Props = {
    value: string[];
    onChange: (value: string[]) => void;
    label?: string;
    max?: number;
};

export default function LanguagesSpokenBottomSheet({
    value,
    onChange,
    label = "Languages spoken",
    max = 5,
}: Props) {
    const sheetRef = useRef<AppBottomSheetRef>(null);

    const [search, setSearch] = useState("");
    const [draft, setDraft] = useState<string[]>(value);

    const filteredLanguages = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return LANGUAGE_OPTIONS;
        }

        return LANGUAGE_OPTIONS.filter((language) =>
            language.toLowerCase().includes(query)
        );
    }, [search]);

    const present = useCallback(() => {
        setDraft(value);
        setSearch("");
        sheetRef.current?.present();
    }, [value]);

    const handleDone = useCallback(() => {
        onChange(draft);
        sheetRef.current?.dismiss();
    }, [draft, onChange]);

    return (
        <>
            {/* Trigger */}
            <View className="gap-2">
                <Text className="text-[15px] font-semibold text-foreground">
                    {label}
                </Text>

                <Pressable
                    onPress={present}
                    className="min-h-14 flex-row items-center rounded-2xl border border-border bg-background px-4 py-3"
                >
                    <View className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                        <MaterialCommunityIcons
                            name="translate"
                            size={20}
                            color="#FF2D8D"
                        />
                    </View>

                    <View className="flex-1">
                        {value.length > 0 ? (
                            <View className="flex-row flex-wrap">
                                {value.map((language, i) => (
                                    <View
                                        key={language}
                                        className="rounded-full bg-primary/10 py-1"
                                    >
                                        <Text className="text-lg font-medium text-foreground">
                                            {language} {i < value.length - 1 && ", "}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        ) : (
                            <Text className="text-[15px] text-muted-foreground">
                                Select languages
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

            {/* Bottom Sheet */}
            <AppBottomSheet
                ref={sheetRef}
                title="Languages spoken"
                minHeight={520}
            >
                <View className="gap-5">
                    {/* Header */}
                    <View className="flex-row items-center justify-between">
                        <Text className="text-[13px] text-muted-foreground">
                            Choose up to {max}
                        </Text>

                        <Text className="text-[13px] font-semibold text-primary">
                            {draft.length}/{max}
                        </Text>
                    </View>

                    {/* Search */}
                    <View className="h-12 flex-row items-center rounded-2xl border border-border bg-background px-4">
                        <MaterialCommunityIcons
                            name="magnify"
                            size={21}
                            color="#71717A"
                        />

                        <TextInput
                            value={search}
                            onChangeText={setSearch}
                            placeholder="Search languages..."
                            placeholderTextColor="#A1A1AA"
                            className="ml-3 flex-1 text-[15px] text-foreground"
                            autoCorrect={false}
                            autoCapitalize="none"
                        />

                        {search.length > 0 && (
                            <Pressable
                                onPress={() => setSearch("")}
                                className="p-1"
                            >
                                <MaterialCommunityIcons
                                    name="close-circle"
                                    size={19}
                                    color="#A1A1AA"
                                />
                            </Pressable>
                        )}
                    </View>

                    {/* Languages */}
                    <ChipGroup
                        options={filteredLanguages}
                        value={draft}
                        onChange={setDraft}
                        max={max}
                    />

                    {/* No results */}
                    {filteredLanguages.length === 0 && (
                        <View className="items-center py-8">
                            <MaterialCommunityIcons
                                name="translate-off"
                                size={32}
                                color="#A1A1AA"
                            />

                            <Text className="mt-2 text-sm text-muted-foreground">
                                No languages found
                            </Text>
                        </View>
                    )}

                    {/* Done */}
                    <Button
                        onPress={handleDone}
                    >
                        Done
                    </Button>
                </View>
            </AppBottomSheet>
        </>
    );
}