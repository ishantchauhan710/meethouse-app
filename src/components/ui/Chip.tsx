import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Pressable, View } from "react-native";

import { useTheme } from "@/src/providers/ThemeProvider";
import Text from "./Text";

type ChipProps = {
    label: string;
    selected?: boolean;
    onPress?: () => void;
    disabled?: boolean;
    showCheck?: boolean;
};

export default function Chip({
    label,
    selected = false,
    onPress,
    disabled,
    showCheck = true,
}: ChipProps) {
    const theme = useTheme();
    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            style={{
                backgroundColor: selected ? theme.accent + "20" : "transparent",
            }}
            className={`rounded-sm border px-4 py-2 ${selected
                    ? "border-accent"
                    : "border-border"
                } ${disabled ? "opacity-50" : ""}`}
        >
            <View className="flex-row items-center gap-1.5">
                <Text
                    className={`text-sm font-medium ${selected ? "text-accent" : "text-foreground"
                        }`}
                >
                    {label}
                </Text>

                {selected && showCheck && (
                    <MaterialCommunityIcons
                        name="check"
                        size={14}
                        color="#FF3B7F"
                    />
                )}
            </View>
        </Pressable>
    );
}