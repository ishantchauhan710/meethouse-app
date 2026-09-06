import MultiSelectBottomSheet from "../ui/MultiSelectBottomSheet";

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

export default function VibeBottomSheet({
    value,
    onChange,
    label = "Your vibe",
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
            options={VIBE_OPTIONS.map((label) => ({
                id: label,
                label,
            }))}
            label={label}
            title="Your vibe"
            mode="chips"
            multiple
            max={max}
            icon="creation"
            minHeight={430}
            description="Pick what describes you"
        />
    );
}