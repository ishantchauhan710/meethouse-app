import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
    useRef
} from "react";
import { View } from "react-native";

import { useTheme } from "@/src/providers/ThemeProvider";
import AppBottomSheet, {
    AppBottomSheetRef,
} from "../ui/AppBottomSheet";
import Pressable from "../ui/Pressable";
import Text from "../ui/Text";

export type ZodiacSign =
    | "aries"
    | "taurus"
    | "gemini"
    | "cancer"
    | "leo"
    | "virgo"
    | "libra"
    | "scorpio"
    | "sagittarius"
    | "capricorn"
    | "aquarius"
    | "pisces";

export const ZODIAC_OPTIONS: {
    id: ZodiacSign;
    name: string;
    symbol: string;
}[] = [
        { id: "aries", name: "Aries", symbol: "♈" },
        { id: "taurus", name: "Taurus", symbol: "♉" },
        { id: "gemini", name: "Gemini", symbol: "♊" },
        { id: "cancer", name: "Cancer", symbol: "♋" },
        { id: "leo", name: "Leo", symbol: "♌" },
        { id: "virgo", name: "Virgo", symbol: "♍" },
        { id: "libra", name: "Libra", symbol: "♎" },
        { id: "scorpio", name: "Scorpio", symbol: "♏" },
        {
            id: "sagittarius",
            name: "Sagittarius",
            symbol: "♐",
        },
        {
            id: "capricorn",
            name: "Capricorn",
            symbol: "♑",
        },
        { id: "aquarius", name: "Aquarius", symbol: "♒" },
        { id: "pisces", name: "Pisces", symbol: "♓" },
    ];

type ZodiacPickerBottomSheetProps = {
    value?: ZodiacSign;
    onChange: (value: ZodiacSign) => void;
    label?: string;
};

export default function ZodiacPickerBottomSheet({
    value,
    onChange,
    label = "Zodiac sign",
}: ZodiacPickerBottomSheetProps) {
    const sheetRef = useRef<AppBottomSheetRef>(null);

    const selected = ZODIAC_OPTIONS.find(
        (item) => item.id === value
    );

    const handleSelect = (zodiac: ZodiacSign) => {
        onChange(zodiac);
        sheetRef.current?.dismiss();
    };

    const theme = useTheme();

    return (
        <>
            <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">
                    {label}
                </Text>

                <Pressable
                    onPress={() => sheetRef.current?.present()}
                    className={`min-h-11 flex-row items-center rounded-2xl border px-4 ${selected ? "border-accent" : "border-border"}`}
                    style={{
                        backgroundColor: selected
                            ? theme.accent + "18"
                            : theme.card,
                    }}
                >
                    <View className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                        <Text className="text-[21px]">
                            {selected?.symbol ?? "♈"}
                        </Text>
                    </View>

                    <View className="flex-1">
                        <Text
                            className={
                                selected
                                    ? "text-sm font-medium text-foreground"
                                    : "text-sm text-muted-foreground"
                            }
                        >
                            {selected?.name ?? "Select your zodiac sign"}
                        </Text>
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
                title="Your zodiac sign"
                minHeight={420}
            >
                <Text className="mb-2 text-[13px] text-muted-foreground">
                    Choose your zodiac sign
                </Text>

                <View className="flex-row flex-wrap gap-3">
                    {ZODIAC_OPTIONS.map((zodiac) => {
                        const isSelected = zodiac.id === value;

                        return (
                            <Pressable
                                key={zodiac.id}
                                onPress={() =>
                                    handleSelect(zodiac.id)
                                }
                                className={`
                                    w-[31%]
                                    items-center
                                    rounded-2xl
                                    border
                                    px-2
                                    py-4
                                    ${isSelected
                                        ? "border-primary bg-primary/10"
                                        : "border-border bg-background"
                                    }
                                `}
                            >
                                <Text className="mb-2 text-[30px]">
                                    {zodiac.symbol}
                                </Text>

                                <Text
                                    className={`
                                        text-center
                                        text-[13px]
                                        font-semibold
                                        ${isSelected
                                            ? "text-primary"
                                            : "text-foreground"
                                        }
                                    `}
                                >
                                    {zodiac.name}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>
            </AppBottomSheet>
        </>
    );
}