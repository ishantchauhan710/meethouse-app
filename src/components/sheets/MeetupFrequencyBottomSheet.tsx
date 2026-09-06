import MultiSelectBottomSheet from "../ui/MultiSelectBottomSheet";

export const MEETUP_FREQUENCY_OPTIONS = [
    {
        id: "every_day",
        label: "Every day",
        icon: "calendar-today",
    },
    {
        id: "few_times_week",
        label: "A few times a week",
        icon: "calendar-week",
    },
    {
        id: "once_week",
        label: "Once a week",
        icon: "calendar-check",
    },
    {
        id: "few_times_month",
        label: "A few times a month",
        icon: "calendar-month",
    },
    {
        id: "whenever",
        label: "Whenever something comes up",
        icon: "calendar-clock",
    },
] as const;

export type MeetupFrequency =
    (typeof MEETUP_FREQUENCY_OPTIONS)[number]["id"];

export default function MeetupFrequencyBottomSheet({
    value,
    onChange,
    label = "How often meetup",
}: {
    value?: MeetupFrequency;
    onChange: (value: MeetupFrequency) => void;
    label?: string;
}) {
    return (
        <MultiSelectBottomSheet
            value={value ?? ""}
            onChange={(value) =>
                onChange(value as MeetupFrequency)
            }
            options={MEETUP_FREQUENCY_OPTIONS}
            label={label}
            title="How often meetup"
            mode="list"
            minHeight={420}
            icon="calendar-clock"
            description="How often do you like to meet?"
        />
    );
}