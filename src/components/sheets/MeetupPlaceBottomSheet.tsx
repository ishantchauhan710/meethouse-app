import MultiSelectBottomSheet from "../ui/MultiSelectBottomSheet";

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

export default function MeetupPlaceBottomSheet({
    value,
    onChange,
    label = "Where do you like to meet?",
    max = 3,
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
            options={MEETUP_PLACE_OPTIONS.map((label) => ({
                id: label,
                label,
            }))}
            label={label}
            title="Where do you like to meet?"
            mode="chips"
            multiple
            max={max}
            icon="map-marker-outline"
            minHeight={500}
            description="Pick your favorite places"
        />
    );
}