import MultiSelectBottomSheet from "../ui/MultiSelectBottomSheet";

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
}: {
    value?: ZodiacSign;
    onChange: (value: ZodiacSign) => void;
    label?: string;
}) {
    return (
        <MultiSelectBottomSheet
            value={value ?? ""}
            onChange={(value) =>
                onChange(value as ZodiacSign)
            }
            options={ZODIAC_OPTIONS.map((item) => ({
                id: item.id,
                label: item.name,
                symbol: item.symbol,
            }))}
            label={label}
            title="Your zodiac sign"
            mode="grid"
            minHeight={420}
            icon="star-four-points"
            description="Choose your zodiac sign"
        />
    );
}