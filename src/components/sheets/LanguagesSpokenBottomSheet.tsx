import MultiSelectBottomSheet, { BottomSheetOption } from "../ui/MultiSelectBottomSheet";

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

const options: BottomSheetOption[] = LANGUAGE_OPTIONS.map((label) => ({
    id: label,
    label,
}));

export default function LanguagesSpokenBottomSheet({
    value,
    onChange,
    label = "Languages spoken",
    max = 5,
}: {
    value: string[];
    onChange: (value: string[]) => void;
    label?: string;
    max?: number;
}) {
    return (
        <MultiSelectBottomSheet
            value={value}
            onChange={(value) => onChange(value as string[])}
            options={options}
            label={label}
            title="Languages spoken"
            mode="chips"
            multiple
            max={max}
            icon="translate"
            minHeight={520}
            searchable
            searchPlaceholder="Search languages..."
            description={`Choose up to ${max}`}
        />
    );
}