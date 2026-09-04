import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRef } from "react";
import { View } from "react-native";

import AppBottomSheet, {
    AppBottomSheetRef,
} from "../ui/AppBottomSheet";
import Pressable from "../ui/Pressable";
import Text from "../ui/Text";

export type MeetupFrequency = string

export const MEETUP_FREQUENCY_OPTIONS: {
    id: MeetupFrequency;
    name: string;
    icon: string;
}[] = [
    {
        id: "every_day",
        name: "Every day",
        icon: "calendar-today",
    },
    {
        id: "few_times_week",
        name: "A few times a week",
        icon: "calendar-week",
    },
    {
        id: "once_week",
        name: "Once a week",
        icon: "calendar-check",
    },
    {
        id: "few_times_month",
        name: "A few times a month",
        icon: "calendar-month",
    },
    {
        id: "whenever",
        name: "Whenever something comes up",
        icon: "calendar-clock",
    },
];

type MeetupFrequencyBottomSheetProps = {
    value?: MeetupFrequency;
    onChange: (value: MeetupFrequency) => void;
    label?: string;
};

export default function MeetupFrequencyBottomSheet({
    value,
    onChange,
    label = "How often meetup",
}: MeetupFrequencyBottomSheetProps) {
    const sheetRef = useRef<AppBottomSheetRef>(null);

    const selected = MEETUP_FREQUENCY_OPTIONS.find(
        (item) => item.id === value
    );

    const handleSelect = (frequency: MeetupFrequency) => {
        onChange(frequency);
        sheetRef.current?.dismiss();
    };

    return (
        <>
            {/* Trigger */}
            <View className="gap-2">
                <Text className="text-[15px] font-semibold text-foreground">
                    {label}
                </Text>

                <Pressable
                    onPress={() => sheetRef.current?.present()}
                    className="h-14 flex-row items-center rounded-2xl border border-border bg-background px-4"
                >
                    <View className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                        <MaterialCommunityIcons
                            name={
                                selected?.icon as keyof typeof MaterialCommunityIcons.glyphMap ??
                                "calendar-clock"
                            }
                            size={20}
                            color="#FF2D8D"
                        />
                    </View>

                    <View className="flex-1">
                        <Text
                            className={
                                selected
                                    ? "text-[15px] font-medium text-foreground"
                                    : "text-[15px] text-muted-foreground"
                            }
                        >
                            {selected?.name ?? "Select meetup frequency"}
                        </Text>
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
                title="How often meetup"
                minHeight={420}
            >
                <Text className="mb-3 text-[13px] text-muted-foreground">
                    How often do you like to meet?
                </Text>

                <View className="gap-3">
                    {MEETUP_FREQUENCY_OPTIONS.map((option) => {
                        const isSelected = option.id === value;

                        return (
                            <Pressable
                                key={option.id}
                                onPress={() => handleSelect(option.id)}
                                className={`
                                    flex-row
                                    items-center
                                    rounded-2xl
                                    border
                                    px-4
                                    py-4
                                    ${
                                        isSelected
                                            ? "border-primary bg-primary/10"
                                            : "border-border bg-background"
                                    }
                                `}
                            >
                                <View
                                    className={`
                                        mr-3
                                        h-10
                                        w-10
                                        items-center
                                        justify-center
                                        rounded-full
                                        ${
                                            isSelected
                                                ? "bg-primary/15"
                                                : "bg-muted"
                                        }
                                    `}
                                >
                                    <MaterialCommunityIcons
                                        name={
                                            option.icon as keyof typeof MaterialCommunityIcons.glyphMap
                                        }
                                        size={21}
                                        color={
                                            isSelected
                                                ? "#FF2D8D"
                                                : "#71717A"
                                        }
                                    />
                                </View>

                                <Text
                                    className={`
                                        flex-1
                                        text-[15px]
                                        font-semibold
                                        ${
                                            isSelected
                                                ? "text-primary"
                                                : "text-foreground"
                                        }
                                    `}
                                >
                                    {option.name}
                                </Text>

                                {isSelected && (
                                    <MaterialCommunityIcons
                                        name="check-circle"
                                        size={21}
                                        color="#FF2D8D"
                                    />
                                )}
                            </Pressable>
                        );
                    })}
                </View>
            </AppBottomSheet>
        </>
    );
}