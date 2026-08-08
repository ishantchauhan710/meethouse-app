import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Platform } from "react-native";

import Pressable from "../ui/Pressable";
import { VStack } from "../ui/Stack";
import TextField from "../ui/TextField";

interface DatePickerProps {
    value: Date | null;
    onChange: (date: Date) => void;
    label?: string;
    placeholder?: string;
    minAge?: number;
    maxAge?: number;
}

export default function DatePicker({
    value,
    onChange,
    label = "Date of birth",
    placeholder = "Select your date of birth",
    minAge = 13,
    maxAge = 100,
}: DatePickerProps) {
    const [showDatePicker, setShowDatePicker] = useState(false);

    function formatDate(date: Date) {
        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    }

    function getMinimumDate() {
        const date = new Date();

        date.setFullYear(date.getFullYear() - maxAge);

        return date;
    }

    function getMaximumDate() {
        const date = new Date();

        date.setFullYear(date.getFullYear() - minAge);

        return date;
    }

    function handleDateChange(
        _: unknown,
        selectedDate?: Date
    ) {
        if (Platform.OS === "android") {
            setShowDatePicker(false);
        }

        if (!selectedDate) return;

        onChange(selectedDate);
    }

    return (
        <VStack gap="sm">
            <TextField
                label={label}
                value={value ? formatDate(value) : ""}
                onChangeText={() => { }}
                placeholder={placeholder}
                startIcon="calendar-outline"
                endIcon="chevron-down-outline"
                readOnly
            />

            <Pressable
                onPress={() => setShowDatePicker(true)}
                className="absolute inset-x-0 bottom-0 top-6"
            />

            {showDatePicker && (
                <DateTimePicker
                    value={value ?? new Date(2000, 0, 1)}
                    mode="date"
                    display={
                        Platform.OS === "ios"
                            ? "spinner"
                            : "default"
                    }
                    maximumDate={getMaximumDate()}
                    minimumDate={getMinimumDate()}
                    onChange={handleDateChange}
                />
            )}
        </VStack>
    );
}