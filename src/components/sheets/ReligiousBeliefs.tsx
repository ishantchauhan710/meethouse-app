import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRef } from "react";
import { View } from "react-native";

import AppBottomSheet, {
    AppBottomSheetRef,
} from "../ui/AppBottomSheet";
import Pressable from "../ui/Pressable";
import Text from "../ui/Text";

export type ReligiousBelief =
    | "hindu"
    | "muslim"
    | "christian"
    | "sikh"
    | "buddhist"
    | "jain"
    | "jewish"
    | "agnostic"
    | "atheist"
    | "spiritual"
    | "other"
    | "prefer_not_to_say";

export const RELIGIOUS_BELIEF_OPTIONS: {
    id: ReligiousBelief;
    name: string;
    icon: keyof typeof MaterialCommunityIcons.glyphMap;
}[] = [
    {
        id: "hindu",
        name: "Hindu",
        icon: "om",
    },
    {
        id: "muslim",
        name: "Muslim",
        icon: "star-crescent",
    },
    {
        id: "christian",
        name: "Christian",
        icon: "cross",
    },
    {
        id: "sikh",
        name: "Sikh",
        icon: "khanda",
    },
    {
        id: "buddhist",
        name: "Buddhist",
        icon: "meditation",
    },
    {
        id: "jain",
        name: "Jain",
        icon: "hands-pray",
    },
    {
        id: "jewish",
        name: "Jewish",
        icon: "star-david",
    },
    {
        id: "agnostic",
        name: "Agnostic",
        icon: "help-circle-outline",
    },
    {
        id: "atheist",
        name: "Atheist",
        icon: "account-question-outline",
    },
    {
        id: "spiritual",
        name: "Spiritual",
        icon: "meditation",
    },
    {
        id: "other",
        name: "Other",
        icon: "dots-horizontal-circle-outline",
    },
    {
        id: "prefer_not_to_say",
        name: "Prefer not to say",
        icon: "eye-off-outline",
    },
];

type ReligiousBeliefPickerBottomSheetProps = {
    value?: ReligiousBelief;
    onChange: (value: ReligiousBelief) => void;
    label?: string;
};

export default function ReligiousBeliefPickerBottomSheet({
    value,
    onChange,
    label = "Religious beliefs",
}: ReligiousBeliefPickerBottomSheetProps) {
    const sheetRef = useRef<AppBottomSheetRef>(null);

    const selected = RELIGIOUS_BELIEF_OPTIONS.find(
        (item) => item.id === value
    );

    const handleSelect = (belief: ReligiousBelief) => {
        onChange(belief);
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
                    className="min-h-11 flex-row items-center rounded-2xl border border-border bg-background px-4"
                >
                    <View className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                        <MaterialCommunityIcons
                            name={
                                selected?.icon ??
                                "hands-pray"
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
                            {selected?.name ??
                                "Select your religious beliefs"}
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
                title="Religious beliefs"
                minHeight={500}
            >
                <Text className="mb-2 text-[13px] text-muted-foreground">
                    Choose what best describes you
                </Text>

                <View className="flex-row flex-wrap gap-3">
                    {RELIGIOUS_BELIEF_OPTIONS.map((belief) => {
                        const isSelected = belief.id === value;

                        return (
                            <Pressable
                                key={belief.id}
                                onPress={() =>
                                    handleSelect(belief.id)
                                }
                                className={`
                                    w-[31%]
                                    items-center
                                    rounded-2xl
                                    border
                                    px-2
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
                                        mb-2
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
                                        name={belief.icon}
                                        size={22}
                                        color={
                                            isSelected
                                                ? "#FF2D8D"
                                                : "#71717A"
                                        }
                                    />
                                </View>

                                <Text
                                    className={`
                                        text-center
                                        text-[13px]
                                        font-semibold
                                        ${
                                            isSelected
                                                ? "text-primary"
                                                : "text-foreground"
                                        }
                                    `}
                                >
                                    {belief.name}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>
            </AppBottomSheet>
        </>
    );
}