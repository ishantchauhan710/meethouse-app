import { MaterialCommunityIcons } from "@expo/vector-icons";
import MultiSelectBottomSheet from "../ui/MultiSelectBottomSheet";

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
}: {
    value?: ReligiousBelief;
    onChange: (value: ReligiousBelief) => void;
    label?: string;
}) {
    return (
        <MultiSelectBottomSheet
            value={value ?? ""}
            onChange={(value) =>
                onChange(value as ReligiousBelief)
            }
            options={RELIGIOUS_BELIEF_OPTIONS.map((item) => ({
                id: item.id,
                label: item.name,
                icon: item.icon,
            }))}
            label={label}
            title="Religious beliefs"
            mode="grid"
            minHeight={500}
            icon="hands-pray"
            description="Choose what best describes you"
        />
    );
}