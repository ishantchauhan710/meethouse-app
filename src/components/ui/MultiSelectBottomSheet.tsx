import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TextInput, View } from "react-native";

import { useTheme } from "@/src/providers/ThemeProvider";

import AppBottomSheet, {
    AppBottomSheetRef,
} from "../ui/AppBottomSheet";
import Button from "../ui/Button";
import ChipGroup from "../ui/ChipGroup";
import Pressable from "../ui/Pressable";
import Text from "../ui/Text";

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

export type BottomSheetOption<T extends string = string> = {
    id: T;
    label: string;
    icon?: IconName;
    symbol?: string;
};

type Props<T extends string> = {
    value: T | T[];
    onChange: (value: T | T[]) => void;

    options: BottomSheetOption<T>[];

    label: string;
    title?: string;
    placeholder?: string;
    description?: string;

    mode?: "list" | "grid" | "chips";
    multiple?: boolean;
    max?: number;

    icon?: IconName;
    minHeight?: number;

    searchable?: boolean;
    searchPlaceholder?: string;

    doneText?: string;
};

export default function MultiSelectBottomSheet<T extends string>({
    value,
    onChange,
    options,

    label,
    title = label,
    placeholder = `Select ${label.toLowerCase()}`,
    description,

    mode = "list",
    multiple = false,
    max = 3,

    icon = "chevron-down",
    minHeight = 420,

    searchable = false,
    searchPlaceholder = "Search...",

    doneText = "Done",
}: Props<T>) {
    const theme = useTheme();
    const sheetRef = useRef<AppBottomSheetRef>(null);

    const [draft, setDraft] = useState<T | T[]>(value);
    const [search, setSearch] = useState("");

    const selected = useMemo(
        () => (multiple ? (draft as T[]) : [draft as T]),
        [draft, multiple],
    );

    const selectedOptions = useMemo(
        () => options.filter((option) => selected.includes(option.id)),
        [options, selected],
    );

    const filteredOptions = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return options;

        return options.filter((option) =>
            option.label.toLowerCase().includes(query),
        );
    }, [options, search]);

    useEffect(() => {
        setDraft(value);
    }, [value]);

    const present = useCallback(() => {
        setDraft(value);
        setSearch("");
        sheetRef.current?.present();
    }, [value]);

    const select = useCallback(
        (id: T) => {
            if (!multiple) {
                onChange(id);
                sheetRef.current?.dismiss();
                return;
            }

            const current = draft as T[];

            if (current.includes(id)) {
                setDraft(current.filter((item) => item !== id));
                return;
            }

            if (current.length >= max) return;

            setDraft([...current, id]);
        },
        [draft, max, multiple, onChange],
    );

    const done = useCallback(() => {
        onChange(draft);
        sheetRef.current?.dismiss();
    }, [draft, onChange]);

    const displayValue = selectedOptions.length
        ? selectedOptions.map((item) => item.label).join(", ")
        : placeholder;

    const hasValue = selectedOptions.length > 0;

    return (
        <>
            {/* Trigger */}
            <View className="gap-2">
                <Text className="text-sm font-medium text-foreground">
                    {label}
                </Text>

                <Pressable
                    onPress={present}
                    className="flex-row items-center rounded-2xl border border-border px-4 py-1"
                    style={{
                        backgroundColor: hasValue ? theme.accent + "18" : "",
                        borderColor: hasValue ? theme.accent : theme.border
                    }}
                >
                    {/* Leading icon */}
                    <View className="h-10 w-10 shrink-0 items-center justify-center rounded-full">
                        <MaterialCommunityIcons
                            name={selectedOptions[0]?.icon ?? icon}
                            size={21}
                            color={theme.mutedForeground}
                        />
                    </View>

                    {/* Value */}
                    <View className="ml-1 flex-1 justify-center">
                        <Text
                            numberOfLines={1}
                            className={
                                hasValue
                                    ? "text-sm font-medium text-foreground"
                                    : "text-sm text-muted-foreground"
                            }
                        >
                            {displayValue}
                        </Text>
                    </View>

                    {/* Chevron */}
                    <MaterialCommunityIcons
                        name="chevron-down"
                        size={22}
                        color={theme.mutedForeground}
                    />
                </Pressable>
            </View>

            {/* Bottom sheet */}
            <AppBottomSheet
                ref={sheetRef}
                title={title}
                minHeight={minHeight}
            >
                <View className="gap-5">
                    {/* Description / counter */}
                    {(description || multiple) && (
                        <View className="flex-row items-center justify-between">
                            <Text className="flex-1 text-sm text-muted-foreground">
                                {description ??
                                    `Choose up to ${max}`}
                            </Text>

                            {multiple && (
                                <View className="ml-3 rounded-full bg-primary/10 px-3 py-1.5">
                                    <Text className="text-xs font-semibold text-primary">
                                        {(draft as T[]).length}/{max}
                                    </Text>
                                </View>
                            )}
                        </View>
                    )}

                    {/* Search */}
                    {searchable && (
                        <View className="h-14 flex-row items-center rounded-2xl border border-border bg-card px-4">
                            <MaterialCommunityIcons
                                name="magnify"
                                size={21}
                                color={theme.mutedForeground}
                            />

                            <TextInput
                                value={search}
                                onChangeText={setSearch}
                                placeholder={searchPlaceholder}
                                placeholderTextColor={
                                    theme.mutedForeground
                                }
                                className="ml-3 flex-1 text-base text-foreground"
                                autoCorrect={false}
                                autoCapitalize="none"
                            />

                            {!!search && (
                                <Pressable
                                    onPress={() => setSearch("")}
                                    className="h-8 w-8 items-center justify-center"
                                >
                                    <MaterialCommunityIcons
                                        name="close-circle"
                                        size={20}
                                        color={theme.mutedForeground}
                                    />
                                </Pressable>
                            )}
                        </View>
                    )}

                    {/* Chips */}
                    {mode === "chips" && (
                        <ChipGroup
                            options={filteredOptions.map(
                                (option) => option.label,
                            )}
                            value={selectedOptions.map(
                                (option) => option.label,
                            )}
                            onChange={(labels) => {
                                const ids = labels
                                    .map(
                                        (label) =>
                                            options.find(
                                                (option) =>
                                                    option.label === label,
                                            )?.id,
                                    )
                                    .filter(Boolean) as T[];

                                setDraft(ids);
                            }}
                            max={max}
                        />
                    )}

                    {/* List / Grid */}
                    {(mode === "list" || mode === "grid") && (
                        <View
                            className={
                                mode === "grid"
                                    ? "flex-row flex-wrap gap-3"
                                    : "gap-2"
                            }
                        >
                            {filteredOptions.map((option) => {
                                const isSelected =
                                    selected.includes(option.id);

                                return (
                                    <Pressable
                                        key={option.id}
                                        onPress={() =>
                                            select(option.id)
                                        }
                                        // className={
                                        //     mode === "grid"
                                        //         ? `w-[31%] items-center justify-center rounded-2xl border px-2 py-5 ${
                                        //               isSelected
                                        //                   ? "border-primary bg-primary/10"
                                        //                   : "border-border bg-card"
                                        //           }`
                                        //         : `h-14 flex-row items-center rounded-2xl border px-4 ${
                                        //               isSelected
                                        //                   ? "border-primary bg-primary/10"
                                        //                   : "border-border bg-card"
                                        //           }`
                                        // }
                                        className={
                                            mode === "grid"
                                                ? `w-[31%] items-center justify-center rounded-2xl border px-2 py-5`
                                                : `h-14 flex-row items-center rounded-2xl border px-4`
                                        }
                                        style={{
                                            borderColor: isSelected
                                                ? theme.accent
                                                : theme.border,
                                            backgroundColor: isSelected
                                                ? theme.accent + "1A"
                                                : theme.card,
                                        }}
                                    >
                                        {/* Option icon */}
                                        {option.symbol ? (
                                            <Text
                                                className={
                                                    mode === "grid"
                                                        ? "mb-2 text-[28px]"
                                                        : "mr-3 text-2xl"
                                                }

                                            >
                                                {option.symbol}
                                            </Text>
                                        ) : option.icon ? (
                                            <View
                                                className={
                                                    mode === "grid"
                                                        ? `mb-3 h-11 w-11 items-center justify-center rounded-full ${isSelected
                                                            ? "bg-primary/15"
                                                            : "bg-muted"
                                                        }`
                                                        : `mr-3 h-10 w-10 items-center justify-center rounded-full ${isSelected
                                                            ? "bg-primary/15"
                                                            : "bg-muted"
                                                        }`
                                                }
                                            >
                                                <MaterialCommunityIcons
                                                    name={option.icon}
                                                    size={22}
                                                    color={
                                                        isSelected
                                                            ? theme.accent
                                                            : theme.mutedForeground
                                                    }
                                                />
                                            </View>
                                        ) : null}

                                        {/* Label */}
                                        <Text
                                            numberOfLines={1}
                                            className={
                                                mode === "grid"
                                                    ? `text-center text-sm font-semibold ${isSelected
                                                        ? "text-accent"
                                                        : "text-foreground"
                                                    }`
                                                    : `flex-1 text-sm font-medium ${isSelected
                                                        ? "text-accent"
                                                        : "text-foreground"
                                                    }`
                                            }
                                        >
                                            {option.label}
                                        </Text>

                                        {/* Selected indicator */}
                                        {mode === "list" &&
                                            isSelected && (
                                                <View className="ml-3 h-6 w-6 items-center justify-center rounded-full bg-accent">
                                                    <MaterialCommunityIcons
                                                        name="check"
                                                        size={15}
                                                        color={
                                                            theme.accentForeground
                                                        }
                                                    />
                                                </View>
                                            )}
                                    </Pressable>
                                );
                            })}
                        </View>
                    )}

                    {/* Empty search */}
                    {searchable &&
                        filteredOptions.length === 0 && (
                            <View className="items-center py-10">
                                <View className="h-12 w-12 items-center justify-center rounded-full bg-muted">
                                    <MaterialCommunityIcons
                                        name="magnify-close"
                                        size={25}
                                        color={
                                            theme.mutedForeground
                                        }
                                    />
                                </View>

                                <Text className="mt-3 text-sm font-medium text-muted-foreground">
                                    No results found
                                </Text>
                            </View>
                        )}

                    {/* Done */}
                    {multiple && (
                        <Button
                            onPress={done}
                            endIcon="checkmark"
                        >
                            {doneText}
                        </Button>
                    )}
                </View>
            </AppBottomSheet>
        </>
    );
}
